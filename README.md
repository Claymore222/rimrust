# RimRust

A fast, lightweight, open-source cross-platform **RimWorld Mod Manager** built with **Tauri v2, Rust, and React/TypeScript**.

Designed as a modern native alternative to RimPy (~3 MB Windows installer, sub-second scanning for 300+ mods), supporting **Steam, Epic Games Store, GOG, and standalone** RimWorld installations.

---

## Download & Installation

Download the latest release from the [**GitHub Releases**](https://github.com/Claymore222/rimrust/releases/latest) page:

| Platform | Recommended File | Notes |
| :--- | :--- | :--- |
| **Windows (64-bit)** | **`RimRust_x.x.x_x64-setup.exe`** | Recommended NSIS installer (~3 MB). Installs per-user, no admin required, supports automatic in-app updates. *(Alternatively, `RimRust_x.x.x_x64_en-US.msi` for standard Windows Installer.)* |
| **macOS (Apple Silicon — M1/M2/M3/M4)** | **`RimRust_x.x.x_aarch64.dmg`** | Drag RimRust into Applications. Supports automatic in-app updates. |
| **macOS (Intel)** | **`RimRust_x.x.x_x64.dmg`** | For Intel-based Macs. Supports automatic in-app updates. |
| **Linux (Ubuntu / Debian)** | **`RimRust_x.x.x_amd64.deb`** | Native Debian/Ubuntu package. |
| **Linux (Universal)** | **`RimRust_x.x.x_amd64.AppImage`** | Portable executable for any Linux distro (`chmod +x` and run). Supports automatic in-app updates. |

> **Note:** Files ending in `.sig`, `.app.tar.gz`, and `latest.json` are signed updater metadata used automatically by RimRust's built-in updater — you do **not** need to download them manually.

---

## Key Features

- **Fast Parallel Scanning & Safe Config Writes**
  - Multi-threaded `About.xml` scanner (`rayon`) with tolerant event-based XML parsing (a single malformed mod never breaks scanning).
  - Auto-detects RimWorld across Steam libraries (`libraryfolders.vdf` + Windows Registry + Linux Flatpak), Epic Games Launcher manifests, and GOG/standalone folders.
  - Safe atomic `ModsConfig.xml` writes that strictly preserve `<version>` and `<knownExpansions>`, creating `.bak` backups and a 20-entry snapshot history with `+ / -` diff restore.
- **Tiered Auto-Sorting & 6-Type Conflict Validation**
  - `petgraph` 4-tier topological sorter (`Harmony / loadTop` → `Core & Official DLCs` → `Standard Mods` → `loadBottom`) with deterministic alphabetical tie-breaking and automatic cycle breaking.
  - Supports **RimSort Community Rules Database** + personal **Custom User Sorting Rules** (`loadAfter`, `loadBefore`, `loadTop`, `loadBottom`).
  - Live conflict detection for missing dependencies (with 1-click activate or SteamCMD download), incompatible mods, version mismatches, load order violations, cycles, and duplicate `packageId`s.
- **Embedded Steam Workshop Tab & Live SteamCMD Engine**
  - Same-window isolated Steam Workshop browser tab (strictly zero Tauri IPC permissions on remote content) with live mod/collection detection and 1-click Turkish translation search.
  - Anonymous batch SteamCMD downloader with real-time per-mod parallel installation, live side-by-side queue + console, retry, cancellation, and safe mod deletion.
- **Version-Aware Safe Mod Updates & 1-Click Rollback**
  - Dedicated **Updates** tab comparing local versions against Steam Workshop version tags (`1.5`, `1.6`, `1.7`, etc.) so you can safely update only mods compatible with your current RimWorld version.
  - Automatic pre-update backup snapshots with 1-click rollback.
- **Profiles, `.rws` Save Import, `todds` DDS Optimizer & `Player.log` Analyzer**
  - Manage mod profiles, import/export RimPy/RimSort XML lists, and extract mod lists directly from RimWorld `.rws` save files in milliseconds.
  - Built-in `todds` DDS texture converter (optional on-demand download) and orphan `Config/Mod_*.xml` cleaner.
  - `Player.log` error/exception analyzer matching stack traces back to installed mods.
  - Built-in signed auto-updater via GitHub Releases (`tauri-plugin-updater`).

---

## Development

### Prerequisites
- [Node.js](https://nodejs.org/) 20+
- [Rust](https://www.rust-lang.org/tools/install) (stable toolchain)
- Tauri v2 OS prerequisites ([Windows / Linux / macOS guide](https://v2.tauri.app/start/prerequisites/))

### Commands

```bash
# Install frontend dependencies
npm install

# Run in development mode
npm run tauri dev

# Run Rust unit + E2E integration tests
cargo test --manifest-path src-tauri/Cargo.toml

# Build production installer / binary
npm run tauri build
```

---

## Third-Party Tools & Disclaimer

- RimRust does **not** bundle or redistribute SteamCMD or `todds` binaries. When requested by the user, they are downloaded directly from Valve's official CDN and the official [`joseasoler/todds`](https://github.com/joseasoler/todds) GitHub Releases.
- RimWorld is a trademark of Ludeon Studios. Steam and Steam Workshop are trademarks of Valve Corporation. RimRust is an independent community project and is not affiliated with Ludeon Studios or Valve.

## License

[MIT](LICENSE)
