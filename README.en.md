<p align="center">
  <img src="docs/images/logo.png" width="96" height="96" alt="RimRust logo">
</p>

<h1 align="center">RimRust</h1>

<p align="center">
  A fast, lightweight mod manager for <b>RimWorld</b>: sort your mods, spot problems, download from the Workshop and
  update safely. Works with the <b>Steam, Epic Games and GOG</b> versions, no Steam account needed.
</p>

<p align="center">
  <a href="https://github.com/Claymore222/rimrust/releases/latest"><img src="https://img.shields.io/github/v/release/Claymore222/rimrust?label=version&color=D97706" alt="Latest version"></a>
  <a href="https://github.com/Claymore222/rimrust/releases"><img src="https://img.shields.io/github/downloads/Claymore222/rimrust/total?label=downloads&color=D97706" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-0F1624" alt="Windows, macOS and Linux">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Claymore222/rimrust?label=license&color=0F1624" alt="License"></a>
</p>

<p align="center">
  <a href="https://github.com/Claymore222/rimrust/releases/latest"><b>Download the latest version</b></a>
  &nbsp;·&nbsp;
  <a href="#installation">Installation</a>
  &nbsp;·&nbsp;
  <a href="README.md">Türkçe</a>
</p>

<p align="center">
  <img src="docs/screenshots/mods-en.png" width="900" alt="Mod manager: details, inactive and active mods, actions">
</p>

> [!NOTE]
> The app is available in English and Turkish. Versions up to v0.1.2 are in Turkish only.

## Features

| | |
|---|---|
| **One-click sorting** | Combines the mods' own rules, RimSort community rules and your custom rules. |
| **Problem detection** | Missing dependencies, incompatible mods, version mismatches, wrong order, cycles and duplicates. |
| **Workshop catalog** | Search more than 50,000 Workshop entries instantly and download mods with their dependencies. |
| **Downloads without Steam** | Mods and collections are downloaded anonymously through SteamCMD, with a live queue and console. |
| **Safer updates** | Shows whether an update supports your game version, backs up the old one and lets you roll back. |
| **Profiles** | Keep several mod lists. Import RimPy and RimSort lists, or read the mods from a `.rws` save. |
| **History** | Your last 20 saved lists, with differences and restore. |
| **Log analyzer** | Finds errors in `Player.log` and points to the mods they may come from. |
| **Maintenance** | DDS texture conversion with `todds` and cleanup of leftover mod settings. |

## Installation

Download the file for your system from the [latest release](https://github.com/Claymore222/rimrust/releases/latest):

| System | File |
|---|---|
| **Windows 10 / 11** | `RimRust_x.x.x_x64-setup.exe` (about 3 MB, no admin rights needed) |
| **macOS, Intel** | `RimRust_x.x.x_x64.dmg` |
| **macOS, Apple Silicon** | `RimRust_x.x.x_aarch64.dmg` (missing from v0.1.2, use [v0.1.1](https://github.com/Claymore222/rimrust/releases/tag/v0.1.1)) |
| **Ubuntu / Debian** | `RimRust_x.x.x_amd64.deb` |
| **Other Linux** | `RimRust_x.x.x_amd64.AppImage` (make it executable with `chmod +x`) |

The installers are not code-signed for Windows or notarized by Apple. On Windows choose **More info** → **Run anyway**. If macOS refuses
to open the app, run `xattr -cr /Applications/RimRust.app`.

## Development

Requires Node.js 20+, stable Rust and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

```bash
npm install
npm run tauri dev
npm test
cargo test --manifest-path src-tauri/Cargo.toml
npm run tauri build
```

## License and credits

[MIT](LICENSE). Uses the community rules and Workshop database from [RimSort](https://github.com/RimSort/RimSort), and
[todds](https://github.com/joseasoler/todds) by joseasoler. SteamCMD and `todds` are not bundled; they are downloaded
from their official sources on request.

<sub>RimRust is an independent community project, not affiliated with Ludeon Studios or Valve. RimWorld is a trademark
of Ludeon Studios. Steam and Steam Workshop are trademarks of Valve Corporation.</sub>
