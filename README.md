<p align="center">
  <img src="docs/images/logo.png" width="96" height="96" alt="RimRust logosu">
</p>

<h1 align="center">RimRust</h1>

<p align="center">
  <b>RimWorld</b> için hızlı ve hafif mod yöneticisi: modlarını sırala, sorunlarını gör, Workshop'tan indir,
  güvenle güncelle. <b>Steam, Epic Games ve GOG</b> sürümleriyle çalışır, Steam hesabı istemez.
</p>

<p align="center">
  <a href="https://github.com/Claymore222/rimrust/releases/latest"><img src="https://img.shields.io/github/v/release/Claymore222/rimrust?label=s%C3%BCr%C3%BCm&color=D97706" alt="Son sürüm"></a>
  <a href="https://github.com/Claymore222/rimrust/releases"><img src="https://img.shields.io/github/downloads/Claymore222/rimrust/total?label=indirme&color=D97706" alt="İndirme sayısı"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-0F1624" alt="Windows, macOS ve Linux">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Claymore222/rimrust?label=lisans&color=0F1624" alt="Lisans"></a>
</p>

<p align="center">
  <a href="https://github.com/Claymore222/rimrust/releases/latest"><b>Son sürümü indir</b></a>
  &nbsp;·&nbsp;
  <a href="#kurulum">Kurulum</a>
  &nbsp;·&nbsp;
  <a href="#neler-yapabilirsin">Özellikler</a>
  &nbsp;·&nbsp;
  <a href="#sık-sorulanlar">Sık sorulanlar</a>
  &nbsp;·&nbsp;
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <img src="docs/screenshots/mods.png" width="900" alt="Mod Yöneticisi: solda mod ayrıntıları, ortada pasif ve aktif modlar, sağda işlemler">
</p>

---

## Neler yapabilirsin

| | |
|---|---|
| **Tek tıkla sıralama** | Harmony, Core, DLC'ler ve modlar doğru sıraya girer. Modların kendi kuralları, RimSort topluluk kuralları ve senin yazdığın kurallar birlikte uygulanır. |
| **Sorunları oyundan önce gör** | Eksik bağımlılık, uyumsuz mod, yanlış sürüm, hatalı sıra, bağımlılık döngüsü ve çift kurulu modlar işaretlenir. |
| **Workshop kataloğu** | 50.000'den fazla Workshop kaydında anında ara; sürüme ve türe göre süz, bağımlılıklarıyla birlikte indir. |
| **Steam'siz indirme** | Modlar ve koleksiyonlar SteamCMD ile anonim iner. Kuyruğu ve konsolu canlı izler, hata alanları yeniden denersin. |
| **Güvenli güncelleme** | Güncellemenin oyun sürümünle uyumlu olup olmadığını baştan görürsün. Eski sürüm yedeklenir, tek tıkla geri dönersin. |
| **Profiller** | Her koloni için ayrı mod listesi tut. RimPy ve RimSort listelerini ya da doğrudan bir `.rws` kayıt dosyasındaki modları içe aktar. |
| **Kayıt geçmişi** | Son 20 mod listen saklanır; neyin eklenip çıktığını görüp eskisine dönebilirsin. |
| **Log inceleme** | `Player.log` içindeki hataları bulur ve hangi moddan gelmiş olabileceğini gösterir. |
| **Bakım araçları** | Mod dokularını `todds` ile DDS'e çevirir, silinmiş modlardan kalan ayar dosyalarını temizler. |
| **Türkçe ve İngilizce** | Arayüz sistem dilinle açılır, Ayarlar'dan değiştirebilirsin (v0.1.2'den sonraki sürümlerde). |
| **Türkçe çeviri arama** | Seçtiğin modun Türkçe çevirisini Workshop'ta tek tıkla arar. |
| **Kendini günceller** | Yeni sürümü haber verir; sen onaylayınca imzası doğrulanır ve kurulur. |

## Ekran görüntüleri

<img src="docs/screenshots/catalog.png" alt="Workshop kataloğu: arama sonuçları ve seçili modun ayrıntıları">
<sub>Workshop kataloğu: sürüm filtresi, bağımlılıklar, tek tıkla indirme</sub>

<img src="docs/screenshots/updates.png" alt="Mod güncellemeleri: uyumlu ve riskli güncellemeler">
<sub>Güncellemeler: uyumlu olanlar ayrı, yedeği olan modlarda "Eski Sürüme Dön"</sub>

<img src="docs/screenshots/profiles.png" alt="Mod profilleri ve içe aktarma">
<sub>Profiller, içe ve dışa aktarma</sub>

> Görüntüler örnek verilerle hazırlandı. Mod kapak görselleri yapımcılarına ait olduğu için burada yok; uygulamada görünürler.

## Kurulum

[Son sürüm sayfasından](https://github.com/Claymore222/rimrust/releases/latest) sistemine uygun dosyayı indir:

| Sistem | Dosya |
|---|---|
| **Windows 10 / 11** | `RimRust_x.x.x_x64-setup.exe` (yaklaşık 3 MB, yönetici izni istemez) |
| **macOS, Intel** | `RimRust_x.x.x_x64.dmg` |
| **macOS, Apple Silicon** | `RimRust_x.x.x_aarch64.dmg` |
| **Ubuntu / Debian** | `RimRust_x.x.x_amd64.deb` |
| **Diğer Linux** | `RimRust_x.x.x_amd64.AppImage` (`chmod +x` ile çalıştırılabilir yap) |

> [!NOTE]
> Apple Silicon dosyası v0.1.2'de yok. Yeni sürüm çıkana kadar [v0.1.1](https://github.com/Claymore222/rimrust/releases/tag/v0.1.1)'i kullanabilirsin.

1. Dosyayı çalıştır. Windows "bilgisayarınızı korudu" uyarısı gösterirse **Ek bilgi** → **Yine de çalıştır** de.
   Uyarının nedeni kurulum dosyasında Windows kod imzası olmaması.
2. RimRust oyun, mod ve ayar klasörlerini kendisi bulur. Bulamazsa **Ayarlar**'dan seç.
3. Modlarını aktif listeye al, **Sırala**'ya, sonra **Kaydet**'e bas (`Ctrl+S`). Hazırsın.

<details>
<summary>macOS uygulamayı açmıyorsa</summary>

RimRust Apple tarafından onaylanmış bir uygulama olmadığı için macOS ilk açılışı engelleyebilir. Uygulamayı
Uygulamalar klasörüne taşıdıktan sonra Terminal'de şunu çalıştır:

```bash
xattr -cr /Applications/RimRust.app
```
</details>

## Güvenlik ve gizlilik

- **Listen yedeklenir.** `ModsConfig.xml` değişmeden önce `ModsConfig.xml.bak` olarak kopyalanır. Oyun sürümü ve DLC
  bilgilerin korunur.
- **Silme sınırlıdır.** Yalnızca ayarladığın mod klasörlerinin içindeki modlar silinebilir; Core ve DLC'ler silinemez.
- **Workshop sayfası ayrıdır.** Uygulama içindeki Steam sayfası RimRust'ın komutlarına erişemez.
- **Veri toplamaz.** İnternete yalnızca Steam (mod bilgisi ve indirme) ve GitHub (katalog, topluluk kuralları,
  `todds`, güncellemeler) için çıkar.
- **Verilerin sende kalır.** Windows'ta `%APPDATA%\com.rimrust.app`, macOS'ta
  `~/Library/Application Support/com.rimrust.app`, Linux'ta `~/.local/share/com.rimrust.app` ve
  `~/.config/com.rimrust.app`.

## Sık sorulanlar

<details>
<summary><b>Oyunu Epic'ten ya da GOG'dan aldım, Workshop modlarını kullanabilir miyim?</b></summary>

Evet. RimRust modları SteamCMD ile indirip oyunun `Mods` klasörüne kurar. SteamCMD yoksa uygulama içinden tek tıkla
kurulur; Steam hesabı gerekmez.
</details>

<details>
<summary><b>RimPy ya da RimSort'tan nasıl geçerim?</b></summary>

RimRust oyunun kullandığı `ModsConfig.xml`'i okur, yani şu anki listen açılışta gelir. Kayıtlı başka listelerin varsa
**Profiller → RimPy / XML İçe Aktar** ile ekleyebilirsin.
</details>

<details>
<summary><b>Bir güncelleme kaydımı bozdu.</b></summary>

**Güncellemeler → Yedeği Olanlar** bölümünde modu bulup **Eski Sürüme Dön**'e bas. Her mod için son güncellemeden
önceki sürüm saklanır.
</details>

<details>
<summary><b>Mod sıram bozuldu, eskisine dönebilir miyim?</b></summary>

Evet. **Profiller → Kayıt Geçmişi** bölümünde son 20 kaydın ve aralarındaki farklar durur.
</details>

<details>
<summary><b>Oyun açılmıyor ya da hata veriyor.</b></summary>

Önce sağ üstteki **Sorun** düğmesine bak. Temizse **Log İncele**, son oyun açılışındaki hataları ve ilgili olabilecek
modları gösterir.
</details>

## Geliştirme

<details>
<summary>Derleme, test ve yayın</summary>

**Yığın:** Tauri 2 · Rust · React 19 · TypeScript · Tailwind CSS 4

Node.js 20+, Rust (stable) ve [Tauri'nin sistem gereksinimleri](https://v2.tauri.app/start/prerequisites/) gerekir.

```bash
npm install
npm run tauri dev                                   # geliştirme
npm test                                            # arayüz testleri
cargo test --manifest-path src-tauri/Cargo.toml     # Rust testleri
npm run tauri build                                 # kurulum dosyaları
```

`vX.Y.Z` etiketi gönderilince [GitHub Actions](.github/workflows/release.yml) testleri çalıştırır, bütün sistemler
için derler ve dosyaları Releases sayfasına yükler.

```
src/                    React arayüzü (components, store, services)
src-tauri/src/core/     tarama, sıralama, doğrulama, SteamCMD, katalog, profiller
src-tauri/src/commands/ arayüzün çağırdığı komutlar
src-tauri/tests/        uçtan uca testler
```
</details>

## Lisans ve teşekkür

[MIT](LICENSE). RimRust şu projelerden yararlanır: [RimSort](https://github.com/RimSort/RimSort) topluluk kuralları ve
Workshop veritabanı, [todds](https://github.com/joseasoler/todds) (joseasoler). SteamCMD ve `todds` pakete dahil değildir;
istediğinde resmî kaynaklarından indirilir.

<sub>RimRust bağımsız bir topluluk projesidir; Ludeon Studios ya da Valve ile bağlantılı değildir. RimWorld, Ludeon
Studios'un; Steam ve Steam Workshop, Valve Corporation'ın ticari markalarıdır.</sub>
