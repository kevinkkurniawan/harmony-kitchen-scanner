# Harmony Cek Stok (Windows app)

The Scanner stock check (https://harmonykitchenscanner.vercel.app) as its own Windows program, for the
store PCs (Loki, 16 Dec 2026: an EXE that does not open in a browser and cannot be used to browse).

- Opens the deployed Scanner page full-size in its own window: no address bar, tabs or menu.
- Any link or redirect to another site is refused, popups and new windows are never opened.
- No internet: a "Tidak bisa terhubung ke server" page with a "Coba Lagi" button. F5 / Ctrl+R reload.
- The page itself is the live Vercel site, so Scanner changes need no new EXE. Rebuild only when this
  folder changes.

## Build

```powershell
cd desktop
npm install
npm run dist
```

`dist/` then holds:

- `HarmonyCekStok-<version>-setup.exe`: installs for the current Windows user, adds a desktop shortcut.
- `HarmonyCekStok-<version>-portable.exe`: a single file that runs without installing.

The EXEs are not code-signed, so Windows SmartScreen shows "Windows protected your PC" on first run:
click "More info" then "Run anyway".

`npm start` runs it from source. Set `HARMONY_SCANNER_URL` to point it at another Scanner deployment.
