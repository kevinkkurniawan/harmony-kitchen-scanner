// Harmony Cek Stok: Windows app that opens only the Scanner stock check (Loki, 16 Dec: "semacam EXE sendiri
// yang dibuka tidak lewat browser ... cuma buat cek stock dan tidak bisa dibuat browsing").
// It shows the deployed Scanner page in its own window: no address bar, tabs or menu, and any navigation
// away from the Scanner site or any new window is refused, so the window cannot be used to browse.
const { app, BrowserWindow, Menu, session } = require('electron');
const path = require('path');

const SCANNER_URL = process.env.HARMONY_SCANNER_URL || 'https://harmonykitchenscanner.vercel.app/';
const SCANNER_ORIGIN = new URL(SCANNER_URL).origin;
const OFFLINE_PAGE = path.join(__dirname, 'offline.html');
const RETRY_URL = 'https://retry.invalid/';

const isScannerUrl = (url) => {
  try {
    return new URL(url).origin === SCANNER_ORIGIN;
  } catch {
    return false;
  }
};

// One window only: a second start brings the open window forward
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    show: false,
    title: 'Harmony Cek Stok',
    backgroundColor: '#0f172a',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: !app.isPackaged,
      spellcheck: false,
    },
  });
  win.maximize();
  win.once('ready-to-show', () => win.show());

  // Keep the app's own name in the title bar and taskbar
  win.on('page-title-updated', (e) => e.preventDefault());

  const wc = win.webContents;
  // No browsing: other sites are refused, new windows and popups are never opened
  wc.on('will-navigate', (e, url) => {
    if (isScannerUrl(url)) return;
    e.preventDefault();
    // The offline page's "Coba Lagi" button
    if (url === RETRY_URL) loadScanner();
  });
  wc.on('will-redirect', (e, url) => {
    if (!isScannerUrl(url)) e.preventDefault();
  });
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-attach-webview', (e) => e.preventDefault());

  // Keys: F5 / Ctrl+R reload, Esc stays with the page (it resets the search there); zoom keys are kept
  wc.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    const key = input.key.toLowerCase();
    if (key === 'f5' || (input.control && key === 'r')) {
      e.preventDefault();
      loadScanner();
    }
  });

  // No internet / site down: a local page with a retry button instead of Chromium's error page
  wc.on('did-fail-load', (_e, code, _desc, url, isMainFrame) => {
    if (isMainFrame && code !== -3 && isScannerUrl(url)) win.loadFile(OFFLINE_PAGE);
  });

  loadScanner();
}

function loadScanner() {
  if (win) win.loadURL(SCANNER_URL);
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  // The page needs no camera, microphone, location or notifications
  session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
  createWindow();
});

app.on('window-all-closed', () => app.quit());
