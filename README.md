# QR Lens

[![CI / CD](https://github.com/free-soldier28/qr-code/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/free-soldier28/qr-code/actions/workflows/ci-cd.yml)

**Live Demo:** https://free-soldier28.github.io/qr-code/  
**GitHub Actions:** https://github.com/free-soldier28/qr-code/actions

Fast QR code scanner web app with **PWA** support, local scan history, dark/light theming, and localization in 3 languages.

## Features

- **QR code scanning:** real-time camera scanning (with camera switching and torch control when supported), image file upload, drag-and-drop, and clipboard screenshot paste (`Ctrl+V`).
- **Smart content parsing:** URLs (`http`/`https`), Wi-Fi (with password reveal and one-click copy), contacts (`vCard`), email (`mailto:` / `MATMSG:`), phone (`tel:`), SMS (`sms:` / `SMSTO:`), and plain text.
- **Scan history:** automatic or manual saving to `localStorage`, search, type filter tabs, QR preview regeneration, `.txt` export, and clear-all with inline confirmation.
- **One-click copy & share:** instant clipboard copy (with fallback support) and sharing via the native `Web Share API`.
- **Dark & light theme:** Light, Dark, and System modes.
- **Localization:** Russian, English, and Simplified Chinese (`ru`, `en`, `zh`). Defaults to the system language and falls back to English when unsupported; manually changeable in Settings.
- **PWA & offline mode:** installable on Android, iOS, and desktop, static asset precaching via Service Worker, and an offline status banner.

## Tech Stack

- React 19, TypeScript, Vite 8
- Tailwind CSS v4
- `jsqr` (QR decoding) and `qrcode` (QR preview rendering)
- `lucide-react` (icons)
- `vite-plugin-pwa` (Web App Manifest + Workbox Service Worker)
- Vitest + Testing Library (`jsdom`)

## Local Development

```bash
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

> Camera access on mobile browsers requires HTTPS (such as a deployed GitHub Pages site).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npm test` | Run unit and component tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Installing on a Phone (PWA)

1. Open the deployed HTTPS URL on your phone.
2. **Android (Chrome):** tap **Install app** inside the interface, or open **`⋮` → Add to Home screen**.
3. **iPhone / iPad (Safari):** tap **Share → Add to Home Screen → Add**.

## CI/CD & GitHub Pages Deployment

The repository includes `.github/workflows/ci-cd.yml`:

- Every `push` and `pull_request` to `main` runs typechecking (`npm run lint`), tests (`npm test`), and build verification (`npm run build`).
- Every `push` to `main` (or manual `workflow_dispatch`) builds the app with the resolved `VITE_BASE_PATH` (so assets, PWA manifest, and icons work under `/<repo>/`) and deploys it to **GitHub Pages**.

### Enabling GitHub Pages

1. Go to **Settings → Pages** in your GitHub repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).

To build manually for a subpath:

```bash
VITE_BASE_PATH=/your-repo/ npm run build
```

## Project Structure

```text
.github/workflows/ci-cd.yml   # CI/CD (checks + GitHub Pages deploy)
public/                       # PWA icons (SVG, 192/512 PNG, maskable, apple-touch-icon)
src/
  components/                 # ScannerPanel, HistoryPanel, ResultCard, SettingsPanel, PWA/Offline UI
  hooks/                      # usePersistentState, usePWAInstall, useOnlineStatus
  i18n/                       # Translations (ru, en, zh), system locale detection, and tests
  test/                       # Vitest test environment setup
  utils/                      # qrParser, clipboard/share actions, and tests
  App.tsx                     # App shell, navigation, theme sync, and toasts
  main.tsx                    # Entry point and Service Worker registration
```
