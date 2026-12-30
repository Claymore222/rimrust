import type { MessageKey } from ".";

/** German texts, keyed by the Turkish text used in the code. See `formatMessage` for `{0}`. */
export const de: Record<MessageKey, string> = {
  // Shared
  "Kapat": "Schließen",
  "İptal": "Abbrechen",
  "İptal Et": "Abbrechen",
  "Temizle": "Leeren",
  "Yenile": "Aktualisieren",
  "Seç": "Durchsuchen",
  "Kopyala": "Kopieren",
  "Ekle": "Hinzufügen",
  "Aç": "Öffnen",
  "Hata": "Fehler",
  "Hazır": "Bereit",
  "Kurulu": "Installiert",
  "Aktif": "Aktiv",
  "Pasif": "Inaktiv",
  "Aktif Et": "Aktivieren",
  "Pasif Yap": "Deaktivieren",
  "Tümü": "Alle",
  "Tümü ({0})": "Alle ({0})",
  "Hatalar ({0})": "Fehler ({0})",
  "Uyarılar ({0})": "Warnungen ({0})",
  "Aramayı temizle": "Suche leeren",
  "{0} mod": "{0} {0|Mod|Mods}",
  "Açıklama": "Beschreibung",
  "Bağımlılıklar ({0})": "Abhängigkeiten ({0})",
  "Kaydediliyor...": "Wird gespeichert...",
  "Klasör açılamadı: {0}": "Ordner konnte nicht geöffnet werden: {0}",
  "Bağlantı açılamadı: {0}": "Link konnte nicht geöffnet werden: {0}",
  "Panoya kopyalanamadı.": "Konnte nicht in die Zwischenablage kopiert werden.",
  "Önizleme görseli yok": "Kein Vorschaubild",
  "{0} önizleme": "Vorschau für {0}",
  "Belirtilmemiş": "Nicht angegeben",

  // Status bar
  "Toplam": "Gesamt",
  "Kaydedilmedi": "Ungespeichert",
  "Taranıyor...": "Wird gescannt...",
  "Sıralanıyor...": "Wird sortiert...",
  "Bildirimi kapat": "Benachrichtigung schließen",
  "Topluluk Sıralama Kurallarını yönetmek için tıklayın":
    "Klicken, um die Community-Sortierregeln zu verwalten",
  "Kurallar Kapalı": "Regeln aus",
  "Kurallar: {0}": "Regeln: {0}",
  "Kural Yok": "Keine Regeln",

  // Top bar
  "RimWorld Sürümü: {0}": "RimWorld-Version: {0}",
  "Ana sekmeler": "Haupttabs",
  "Mod Yöneticisi": "Mod-Manager",
  "Güncellemeler": "Updates",
  "İndirmeler": "Downloads",
  "Varsayılan Liste": "Standardliste",
  "Hızlı profil seçici": "Schnelle Profilauswahl",
  "Kayıtlı Profiller": "Gespeicherte Profile",
  "Henüz kayıtlı profil yok.": "Noch keine Profile gespeichert.",
  "Profilleri Yönet...": "Profile verwalten...",
  "Oyun veya Config klasörü eksik. Ayarlamak için tıklayın.":
    "Der Spiel- oder Config-Ordner fehlt. Zum Festlegen klicken.",
  "Yol Ayarla": "Pfade festlegen",
  "Geri Al (Ctrl+Z)": "Rückgängig (Ctrl+Z)",
  "Geri Al": "Rückgängig",
  "Yinele (Ctrl+Y)": "Wiederholen (Ctrl+Y)",
  "Yinele": "Wiederholen",
  "Doğrulama Sorunlarını Göster / Gizle":
    "Validierungsprobleme anzeigen / ausblenden",
  "{0|Sorun|Sorun}": "{0|Problem|Probleme}",
  "Sorun Yok": "Keine Probleme",
  "RimRust v{0} indirilebilir — yüklemek için tıklayın":
    "RimRust v{0} ist verfügbar — zum Installieren klicken",
  "v{0} Hazır": "v{0} bereit",
  "Ayarlar": "Einstellungen",

  // Delete mod
  "Modu Sil": "Mod löschen",
  "Modu Sil...": "Mod löschen...",
  "Silinecek Klasör": "Zu löschender Ordner",
  "Bu mod Steam Workshop klasöründe ({0}). Steam aboneliğin devam ediyorsa Steam istemcisi modu tekrar indirebilir; kalıcı kaldırmak için Steam'den abonelikten çıkman gerekir.":
    "Diese Mod befindet sich im Steam Workshop-Ordner ({0}). Wenn dein Steam-Abonnement weiterhin aktiv ist, lädt Steam sie möglicherweise erneut herunter. Um sie dauerhaft zu entfernen, beende das Abonnement bei Steam.",
  "Bu modun klasörü ({0}) ve varsa SteamCMD önbelleği kalıcı olarak silinecek. Bu işlem geri alınamaz.":
    "Der Ordner dieser Mod ({0}) sowie ein eventuell vorhandener SteamCMD-Cache werden dauerhaft gelöscht. Dieser Vorgang kann nicht rückgängig gemacht werden.",
  "Workshop'ta Aç": "Im Workshop öffnen",
  "Siliniyor...": "Wird gelöscht...",
  "Yine de Klasörü Sil": "Ordner trotzdem löschen",
  "Kalıcı Olarak Sil": "Dauerhaft löschen",

  // Log analyzer
  "Player.log Hata Analizcisi": "Player.log-Fehleranalyse",
  "Player.log yolu aranıyor...": "Suche nach Player.log...",
  "Farklı Log Seç": "Anderes Log wählen",
  "Log analizcisini kapat": "Log-Analyse schließen",
  "{0} satır": "{0} {0|Zeile|Zeilen}",
  "Hata, stack trace veya mod ara...":
    "Fehler, Stack-Traces oder Mods suchen...",
  "Player.log analiz ediliyor...": "Player.log wird analysiert...",
  "Player.log dosyası bulunamadı": "Player.log wurde nicht gefunden",
  "RimWorld henüz çalıştırılmamış olabilir veya yapılandırma yolu farklı bir klasörde olabilir. “Farklı Log Seç” ile manuel dosya seçebilirsiniz.":
    "RimWorld wurde möglicherweise noch nicht gestartet oder der Konfigurationsordner liegt an einem anderen Ort. Über „Anderes Log wählen“ kannst du eine Datei manuell auswählen.",
  "Arama filtresiyle eşleşen log kaydı bulunamadı.":
    "Keine Log-Einträge entsprechen deiner Suche.",
  "Bu kategoride hata veya uyarı bulunmadı.":
    "Keine Fehler oder Warnungen in dieser Kategorie.",
  "Modu incele: {0}": "Mod anzeigen: {0}",

  // Profiles
  "Mod Profilleri, İçe Aktarma & Kayıt Geçmişi":
    "Mod-Profile, Import & Speicherverlauf",
  "Profilleri yönetin, RimPy XML veya RimWorld Save (.rws) içe aktarın ya da eski kayıtlara dönün.":
    "Verwalte Profile, importiere eine RimPy XML oder einen RimWorld-Spielstand (.rws) oder kehre zu einer früheren Liste zurück.",
  "Profilleri kapat": "Profile schließen",
  "Profiller & İçe Aktar": "Profile & Import",
  "Kayıt Geçmişi (Diff)": "Speicherverlauf (Diff)",
  "Yeni Profil Kaydet": "Neues Profil speichern",
  "Mevcut aktif liste:": "Aktuelle aktive Liste:",
  "mod": "Mods",
  "Profil adı (örn. Ortaçağ 1.6, Combat Extended)":
    "Profilname (z. B. Mittelalter 1.6, Combat Extended)",
  "Açıklama (isteğe bağlı)": "Beschreibung (optional)",
  "Mevcut Listeyi Profil Olarak Kaydet": "Aktuelle Liste als Profil speichern",
  "Kayıtlı Profiller ({0})": "Gespeicherte Profile ({0})",
  "Henüz kayıtlı profil yok. Yukarıdan mevcut mod listenizi profil olarak kaydedebilirsiniz.":
    "Noch keine Profile gespeichert. Oben kannst du deine aktuelle Mod-Liste als Profil speichern.",
  "Seçili": "Ausgewählt",
  "Güncellendi: {0}": "Aktualisiert: {0}",
  "Yükle": "Laden",
  "Bu profili mevcut aktif mod listesiyle güncelle":
    "Dieses Profil mit der aktuellen aktiven Mod-Liste aktualisieren",
  "Üzerine Kaydet": "Überschreiben",
  "Profili sil": "Profil löschen",
  "{0} profilini sil": "Profil {0} löschen",
  "İçe & Dışa Aktarma (XML / Save .rws)":
    "Import & Export (XML / Spielstand .rws)",
  "RimPy / XML İçe Aktar": "RimPy / XML importieren",
  "Save (.rws) Dosyasından Çek": "Aus Spielstand (.rws) laden",
  "XML Dışa Aktar": "XML exportieren",
  "Metin Kopyala": "Als Text kopieren",
  "İçe aktarılan listede kurulu olmayan {0} mod bulundu":
    "{0} {0|Mod|Mods} aus der importierten Liste {0|ist|sind} nicht installiert",
  "Eksik Modları İndir ({0})": "Fehlende Mods herunterladen ({0})",
  "Eksik mod özetini kapat": "Übersicht fehlender Mods schließen",
  "Workshop ID yok": "Keine Workshop-ID",
  "ModsConfig.xml Kayıt Geçmişi ({0})": "ModsConfig.xml-Speicherverlauf ({0})",
  "Her kaydetmede otomatik anlık görüntü alınır. Mevcut listenle farkını inceleyip tek tıkla dönebilirsin.":
    "Bei jedem Speichern wird automatisch ein Schnappschuss erstellt. Vergleiche ihn mit deiner aktuellen Liste und stelle ihn mit einem Klick wieder her.",
  "Henüz kayıt geçmişi yok. Mod listeni kaydettiğinde (Ctrl+S) anlık görüntüler burada görünecek.":
    "Noch kein Speicherverlauf. Sobald du deine Mod-Liste speicherst (Ctrl+S), erscheinen hier die Schnappschüsse.",
  "+{0} eklenir": "+{0} hinzugefügt",
  "-{0} çıkarılır": "-{0} entfernt",
  "Mevcut liste ile aynı": "Identisch mit aktueller Liste",
  "Geçmiş liste yüklendi ({0} mod). Kaydetmek için Ctrl+S.":
    "Frühere Liste geladen ({0} {0|Mod|Mods}). Zum Speichern Ctrl+S drücken.",
  "Bu Listeye Dön": "Zu dieser Liste zurückkehren",
  "Bu geçmiş kaydını sil": "Diesen Verlaufseintrag löschen",
  "Geçmiş kaydını sil": "Verlaufseintrag löschen",
  "Bu anlık görüntü şu anki aktif mod listenle aynı modları içeriyor.":
    "Dieser Schnappschuss enthält dieselben Mods wie deine aktuelle aktive Liste.",
  "Geri Dönünce Eklenecek ({0})": "Wird hinzugefügt ({0})",
  "Geri Dönünce Çıkarılacak ({0})": "Wird entfernt ({0})",

  // Settings
  "RimWorld Oyun Klasörü": "RimWorld-Spielordner",
  "C:\\Program Files\\Epic Games\\RimWorld veya Steam\\...\\RimWorld":
    "C:\\Program Files\\Epic Games\\RimWorld oder Steam\\...\\RimWorld",
  "Yerel Modlar Klasörü (Mods)": "Lokaler Mods-Ordner (Mods)",
  "Oyun klasörünü seçtiğinizde otomatik doldurulur (<Oyun>/Mods)":
    "Wird beim Auswählen des Spielordners automatisch ausgefüllt (<Spiel>/Mods)",
  "Yapılandırma Klasörü (ModsConfig.xml)": "Config-Ordner (ModsConfig.xml)",
  "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config":
    "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config",
  "Steam Workshop Klasörü (294100) — İsteğe Bağlı (Steam)":
    "Steam Workshop-Ordner (294100) — Optional (Steam)",
  "Epic / GOG kullanıyorsanız boş bırakabilirsiniz":
    "Bei Nutzung von Epic / GOG kann dieses Feld leer bleiben",
  "RimWorld klasör yolları otomatik algılandı.":
    "RimWorld-Ordner wurden automatisch erkannt.",
  "Klasör yolları algılanamadı.": "Ordner konnten nicht erkannt werden.",
  "Mods ve Config yolları otomatik dolduruldu.":
    "Die Pfade für Mods und Config wurden automatisch ausgefüllt.",
  "Klasör seçilemedi: {0}": "Ordner konnte nicht ausgewählt werden: {0}",
  "SteamCMD dosyası seçilemedi: {0}":
    "SteamCMD-Datei konnte nicht ausgewählt werden: {0}",
  "Topluluk kuralları güncellendi ({0} kural).":
    "Community-Regeln aktualisiert ({0} {0|Regel|Regeln}).",
  "Kurallar güncellenemedi: {0}":
    "Regeln konnten nicht aktualisiert werden: {0}",
  "Ayarlar kaydedilemedi: {0}":
    "Einstellungen konnten nicht gespeichert werden: {0}",
  "İsteğe Bağlı": "Optional",
  "Ayarlanmadı": "Nicht festgelegt",
  "Mevcut": "Gefunden",
  "Bulunamadı": "Nicht gefunden",
  "Kontrol ediliyor...": "Wird geprüft...",
  "RimRust Ayarları": "RimRust-Einstellungen",
  "Oyun klasörlerini, SteamCMD yolunu ve sıralama seçeneklerini yapılandırın.":
    "Spielordner, SteamCMD-Pfad und Sortieroptionen konfigurieren.",
  "Ayarları kapat": "Einstellungen schließen",
  "Dil": "Sprache",
  "Arayüz Dili": "Sprache der Oberfläche",
  "Seçtiğin anda uygulanır ve kaydedilir.":
    "Wird sofort angewendet und gespeichert.",
  "Sistem Dili": "Systemsprache",
  "Klasör Yolları": "Ordnerpfade",
  "Algılanıyor...": "Wird erkannt...",
  "Otomatik Algıla": "Automatisch erkennen",
  "Sadece {0}'nü seçmen yeterli; Yerel Modlar ({1}) ve {2} klasörleri otomatik doldurulur. Epic Games / GOG kullanıyorsan Steam Workshop alanını boş bırakabilirsin.":
    "Du musst nur den {0} auswählen; die Ordner für lokale Mods ({1}) und {2} werden automatisch ausgefüllt. Wenn du Epic Games / GOG nutzt, kannst du das Steam Workshop-Feld leer lassen.",
  "SteamCMD (İsteğe Bağlı)": "SteamCMD (Optional)",
  "Otomatik bulunamadı": "Nicht erkannt",
  "Algılanan yol:": "Erkannter Pfad:",
  "Bilgisayarınızda zaten kurulu bir {0} varsa aşağıdan seçebilir veya Workshop panelinden tek tıkla kurabilirsiniz.":
    "Wenn {0} bereits auf deinem Computer installiert ist, kannst du es unten auswählen oder es mit einem Klick im Workshop-Bereich installieren.",
  "Örn. C:\\steamcmd\\steamcmd.exe (boşsa otomatik algılanır)":
    "Z. B. C:\\steamcmd\\steamcmd.exe (wird leer automatisch erkannt)",
  "Özel yolu temizle": "Benutzerdefinierten Pfad löschen",
  "Topluluk Sıralama Kuralları": "Community-Sortierregeln",
  "Sıralamada Topluluk Kurallarını Kullan":
    "Community-Regeln beim Sortieren verwenden",
  "Modların kendi About.xml kurallarına ek olarak RimSort/RimPy topluluk sıralama veritabanını uygular.":
    "Wendet zusätzlich zu den eigenen About.xml-Regeln der Mods die Community-Sortierdatenbank von RimSort/RimPy an.",
  "{0} kural yüklü": "{0} {0|Regel|Regeln} geladen",
  "Yerel kural veritabanı henüz indirilmedi":
    "Die Regeldatenbank wurde noch nicht heruntergeladen",
  "Son güncelleme: {0}": "Zuletzt aktualisiert: {0}",
  "Güncelleniyor...": "Wird aktualisiert...",
  "Kuralları Güncelle": "Regeln aktualisieren",
  "Kendi özel yükleme sırası kurallarınızı ({0} / {1}) yönetin.":
    "Verwalte deine eigenen Ladereihenfolge-Regeln ({0} / {1}).",
  "Özel Sıralama Kurallarını Yönet": "Eigene Regeln verwalten",
  "Oyun Başlatma Ayarları": "Spielstart-Einstellungen",
  "Steam üzerinden başlat ({0})": "Über Steam starten ({0})",
  "Epic Games / GOG için kapalı bırakın; RimWorld yürütülebilir dosyası doğrudan başlatılır.":
    "Für Epic Games / GOG deaktiviert lassen; die ausführbare RimWorld-Datei wird dann direkt gestartet.",
  "Başlatma Argümanları (boşlukla ayrılmış)":
    "Startparameter (durch Leerzeichen getrennt)",
  "Uygulama Güncellemesi (RimRust v{0})": "App-Update (RimRust v{0})",
  "Güncel": "Aktuell",
  "v{0} mevcut": "v{0} verfügbar",
  "Denetleniyor...": "Wird geprüft...",
  "Yüklü sürüm:": "Installierte Version:",
  "Yeni sürüm hazır:": "Neue Version verfügbar:",
  "Güncelleme Denetle": "Nach Updates suchen",
  "Kuruluyor ve yeniden başlatılıyor...":
    "Wird installiert und neu gestartet...",
  "Güncelleme indiriliyor...": "Update wird heruntergeladen...",
  "Yeniden Başlatılıyor...": "Wird neu gestartet...",
  "İndiriliyor...": "Wird heruntergeladen...",
  "İndir ve Yeniden Başlat": "Herunterladen und neu starten",
  "Güncelleme sırasında ayarların, profillerin, kayıt geçmişin ve mod yedeklerin eksiksiz korunur.":
    "Deine Einstellungen, Profile, dein Speicherverlauf und deine Mod-Sicherungen bleiben beim Update erhalten.",
  "Kaydet ve Yeniden Tara": "Speichern und neu scannen",

  // Tools
  "Config dosyaları taranamadı: {0}":
    "Config-Dateien konnten nicht gescannt werden: {0}",
  "todds başarıyla kuruldu.": "todds wurde erfolgreich installiert.",
  "todds kurulamadı: {0}": "todds konnte nicht installiert werden: {0}",
  "todds başlatılamadı: {0}": "todds konnte nicht gestartet werden: {0}",
  "DDS temizleme başlatılamadı: {0}":
    "DDS-Bereinigung konnte nicht gestartet werden: {0}",
  "todds işlemi iptal edildi.": "Der todds-Vorgang wurde abgebrochen.",
  "İptal edilemedi: {0}": "Konnte nicht abgebrochen werden: {0}",
  "{0} config dosyası silindi.":
    "{0} {0|Config-Datei|Config-Dateien} gelöscht.",
  "Config dosyaları silinemedi: {0}":
    "Config-Dateien konnten nicht gelöscht werden: {0}",
  "Dosya açılamadı: {0}": "Datei konnte nicht geöffnet werden: {0}",
  "RimRust Bakım & Performans Araçları":
    "RimRust Wartungs- & Leistungswerkzeuge",
  "DDS doku optimizasyonu ile açılışı hızlandırın veya artık mod ayar dosyalarını temizleyin.":
    "Beschleunige den Spielstart mit DDS-Texturen oder bereinige verwaiste Mod-Konfigurationsdateien.",
  "Araçları kapat": "Werkzeuge schließen",
  "DDS Doku Optimizasyonu (todds)": "DDS-Texturoptimierung (todds)",
  "Artık Config Temizleyici (Mod_*.xml)":
    "Config-Bereinigung (Mod_*.xml)",
  "RimWorld her açılışta PNG mod dokularını CPU'da sıkıştırır. {0} ile dokuları bir kez {1} formatına çevirerek ({2} modu ile birlikte) oyun açılışını %50–70 hızlandırabilirsin.":
    "RimWorld komprimiert PNG-Mod-Texturen bei jedem Start auf der CPU. Wenn du sie mit {0} einmalig in das {1}-Format konvertierst (zusammen mit der Mod {2}), startet das Spiel 50–70 % schneller.",
  "todds Durumu": "todds-Status",
  "todds Hazır": "todds bereit",
  "todds Kurulu Değil": "todds nicht installiert",
  "Kuruluyor...": "Wird installiert...",
  "todds Kur": "todds installieren",
  "Kapsam": "Umfang",
  "Aktif Modlar": "Aktive Mods",
  "Tüm Modlar": "Alle Mods",
  "Kalite Profili": "Qualitätsprofil",
  "Yüksek (BC7)": "Hoch (BC7)",
  "Dengeli (BC3)": "Ausgewogen (BC3)",
  "Hızlı (BC1)": "Schnell (BC1)",
  "DDS'ye Dönüştür": "In DDS konvertieren",
  "DDS Dosyalarını Temizle (Geri Al)": "DDS-Dateien entfernen (Rückgängig)",
  "Canlı Çıktı": "Live-Ausgabe",
  "Çalışıyor...": "Läuft...",
  "Tamamlandı": "Fertig",
  "todds çıktısı işlem başlatıldığında burada canlı olarak görünecek...":
    "Die Ausgabe von todds erscheint hier live, sobald ein Vorgang gestartet wird...",
  "Toplam:": "Gesamt:",
  "Yetim (Kurulu Değil):": "Verwaist (nicht installiert):",
  "Yetim (Kurulu Değil)": "Verwaist (nicht installiert)",
  "Tüm Yetimleri Seç ({0})": "Alle verwaisten auswählen ({0})",
  "Seçimi Temizle": "Auswahl aufheben",
  "Emin misin? ({0} sil)": "Sicher? ({0} löschen)",
  "Seçilenleri Sil ({0})": "Ausgewählte löschen ({0})",
  "Yetimler ({0})": "Verwaist ({0})",
  "Eşleşenler ({0})": "Zugeordnet ({0})",
  "Dosya veya mod adı ara...": "Nach Datei- oder Mod-Namen suchen...",
  "Config klasörü taranıyor...": "Config-Ordner wird gescannt...",
  "Artık (yetim) mod config dosyası bulunmadı.":
    "Keine verwaisten Mod-Konfigurationsdateien gefunden.",
  "Bu filtreyle eşleşen Mod_*.xml dosyası yok.":
    "Keine Mod_*.xml-Dateien entsprechen diesem Filter.",
  "Klasörde göster: {0}": "Im Ordner anzeigen: {0}",
  "{0} dosyasını klasörde göster": "{0} im Ordner anzeigen",

  // User rules
  "Şundan Sonra Yükle (loadAfter)": "Laden nach (loadAfter)",
  "Sonra Yükle": "Laden nach",
  "Şundan Önce Yükle (loadBefore)": "Laden vor (loadBefore)",
  "Önce Yükle": "Laden vor",
  "En Üste Sabitle (loadTop)": "Ganz oben anheften (loadTop)",
  "En Üstte": "Ganz oben",
  "En Alta Sabitle (loadBottom)": "Ganz unten anheften (loadBottom)",
  "En Altta": "Ganz unten",
  "Özel Sıralama Kuralları": "Eigene Sortierregeln",
  "Otomatik sıralamada her zaman uygulanacak kişisel yükleme kuralları tanımlayın.":
    "Definiere eigene Ladereihenfolge-Regeln, die bei jeder automatischen Sortierung angewendet werden.",
  "Yeni Kural Ekle": "Neue Regel hinzufügen",
  "Kaynak Mod": "Quell-Mod",
  "Mod seçin...": "Mod auswählen...",
  "Kural Türü": "Regeltyp",
  "Hedef Mod": "Ziel-Mod",
  "Hedef mod seçin...": "Ziel-Mod auswählen...",
  "Not (isteğe bağlı — örn. yama çakışması nedeniyle)":
    "Notiz (optional — z. B. wegen Patch-Konflikt)",
  "Kural Ekle": "Regel hinzufügen",
  "Kayıtlı Kurallar ({0})": "Gespeicherte Regeln ({0})",
  "Henüz özel sıralama kuralı tanımlanmadı. Yukarıdan veya herhangi bir moda sağ tıklayıp “Özel Sıralama Kuralı...” seçerek ekleyebilirsiniz.":
    "Noch keine eigenen Regeln vorhanden. Füge oben eine hinzu oder klicke mit der rechten Maustaste auf eine Mod und wähle „Eigene Sortierregel...“.",
  "Kuralı sil": "Regel löschen",

  // Action sidebar
  "Liste": "Liste",
  "ModsConfig.xml dosyasına kaydet (Ctrl+S)":
    "In ModsConfig.xml speichern (Ctrl+S)",
  "Kaydediliyor": "Speichert",
  "Kaydet": "Speichern",
  "Bağımlılıklar + Topluluk Kuralları ile otomatik sırala":
    "Nach Abhängigkeiten + Community-Regeln sortieren",
  "Sadece mod About.xml kuralları ile otomatik sırala":
    "Nur nach About.xml-Regeln der Mods sortieren",
  "Sırala": "Sortieren",
  "Mod klasörlerini yeniden tara": "Mod-Ordner neu scannen",
  "Son kaydedilen ModsConfig.xml durumuna geri dön":
    "Zum zuletzt gespeicherten Stand von ModsConfig.xml zurückkehren",
  "Geri Yükle": "Wiederherstellen",
  "Yalnızca Core ve resmi DLC'leri aktif bırak":
    "Nur Core und offizielle DLCs aktiv lassen",
  "Araçlar": "Werkzeuge",
  "Mod Profilleri ve RimPy XML İçe/Dışa Aktarma":
    "Mod-Profile und RimPy XML-Import/-Export",
  "Profiller": "Profile",
  "Log İncele": "Log ansehen",
  "DDS Doku Optimizasyonu (todds) ve Artık Config Temizleyici":
    "DDS-Texturoptimierung (todds) und Config-Bereinigung",
  "RimWorld'ü başlat": "RimWorld starten",
  "Başlatılıyor...": "Wird gestartet...",
  "Oyunu Başlat": "Spiel starten",

  // Issues drawer
  "Kurulu Değil": "Nicht installiert",
  "Eksik Bağımlılık": "Fehlende Abhängigkeit",
  "Uyumsuz Mod": "Inkompatible Mod",
  "Sürüm Uyumsuz": "Falsche Version",
  "Sıralama Hatası": "Falsche Ladereihenfolge",
  "Çift PackageId": "Doppelte packageId",
  "Bağımlılık Döngüsü": "Abhängigkeitsschleife",
  "Doğrulama sorunları paneli": "Bereich für Validierungsprobleme",
  "Doğrulama & Sıralama Sorunları": "Validierungs- & Sortierprobleme",
  "Kurulu olmayan modları aktif listeden çıkar":
    "Nicht installierte Mods aus der aktiven Liste entfernen",
  "Kurulu Olmayanları Çıkar ({0})": "Nicht installierte entfernen ({0})",
  "Tüm Eksikleri İndir ({0})": "Alle fehlenden herunterladen ({0})",
  "Sorunlar panelini kapat": "Problembereich schließen",
  "Aktif mod listesinde bu kategoride sorun bulunmadı.":
    "Keine Probleme dieser Art in der aktiven Mod-Liste.",
  "SteamCMD ile indir (#{0})": "Mit SteamCMD herunterladen (#{0})",
  "İndir (SteamCMD)": "Herunterladen (SteamCMD)",
  "Sıralama Uyarısı": "Sortierwarnung",

  // Context menu
  "Kopyalandı: {0}": "Kopiert: {0}",
  "{0} işlemleri": "Aktionen für {0}",
  "Mod Klasörünü Aç": "Mod-Ordner öffnen",
  "Steam Workshop'ta Aç": "Im Steam Workshop öffnen",
  "packageId Kopyala": "packageId kopieren",
  "Workshop'ta TR Çeviri Ara": "Türkische Übersetzung im Workshop suchen",
  "Özel Sıralama Kuralı...": "Eigene Sortierregel...",
  "Mod Ayar Dosyaları (Config)": "Mod-Konfigurationsdateien",
  "Renk Etiketi Ata": "Farbmarkierung zuweisen",
  "Renk etiketini temizle": "Farbmarkierung entfernen",
  "Altın (Çekirdek)": "Gold (Basis)",
  "Zümrüt (İçerik)": "Smaragd (Inhalt)",
  "Mavi (Arayüz / QoL)": "Blau (UI / QoL)",
  "Mor (Kütüphane)": "Violett (Bibliothek)",
  "Kırmızı (Dikkat)": "Rot (Achtung)",
  "Turuncu (Test)": "Orange (Test)",

  // Mod details and rows
  "Mod seçilmedi": "Keine Mod ausgewählt",
  "Detaylarını, bağımlılıklarını ve önizlemesini görmek için listeden bir mod seçin.":
    "Wähle eine Mod aus der Liste aus, um Details, Abhängigkeiten und eine Vorschau zu sehen.",
  "Eksik": "Fehlt",
  "Renk etiketi": "Farbmarkierung",
  "Geliştirici:": "Autor:",
  "Bilinmiyor": "Unbekannt",
  "Mod klasörünü aç": "Mod-Ordner öffnen",
  "Steam Workshop sayfasını aç": "Steam Workshop-Seite öffnen",
  "Steam Workshop'ta bu mod için Türkçe çeviri ara":
    "Im Steam Workshop nach einer türkischen Übersetzung für diese Mod suchen",
  "Kopyalamak için tıklayın": "Zum Kopieren klicken",
  "Sürümler": "Versionen",
  "RimWorld v{0} sürümü listelenmiyor.":
    "RimWorld v{0} ist nicht aufgeführt.",
  "Uyarılar & Sorunlar": "Warnungen & Probleme",
  "İndirme sayfasını aç": "Download-Seite öffnen",
  "Uyumsuz Modlar ({0})": "Inkompatible Mods ({0})",
  "Bu mod için açıklama bulunmuyor.": "Für diese Mod gibt es keine Beschreibung.",
  "Bu mod aktif listende ama kurulu değil. Kurunca aynı sırada yerini alır. Artık istemiyorsan Pasif Yap ile listeden çıkarabilirsin.":
    "Diese Mod ist in deiner aktiven Liste, aber nicht installiert. Sobald du sie installierst, nimmt sie wieder dieselbe Position ein. Wenn du sie nicht mehr möchtest, entferne sie über „Deaktivieren“.",
  "Sürüm uyumsuz (Desteklenen: {0})": "Falsche Version (unterstützt: {0})",
  "About.xml uyarısı: {0}": "About.xml-Warnung: {0}",

  // Mod lists
  "Kaynak filtresi": "Quellenfilter",
  "Resmi": "Offiziell",
  "Yerel": "Lokal",
  "Sürüm uyumluluğu filtresi": "Versionskompatibilitätsfilter",
  "Tüm Sürümler": "Alle Versionen",
  "Uyumlu": "Kompatibel",
  "Uyumsuz": "Inkompatibel",
  "Renk filtresi: {0}": "Farbfilter: {0}",
  "Pasif Modlar": "Inaktive Mods",
  "Buraya bırak → Pasif Yap": "Hier ablegen → Deaktivieren",
  "Buraya bırak → Aktif Et": "Hier ablegen → Aktivieren",
  "Pasif modlarda ara... (Ctrl+F)": "Inaktive Mods durchsuchen... (Ctrl+F)",
  "Pasif modlar listesi": "Liste inaktiver Mods",
  "Gösterilecek pasif mod yok.": "Keine inaktiven Mods vorhanden.",
  "Seçili modları aktif et ({0})": "Ausgewählte Mods aktivieren ({0})",
  "Seçili modları aktif et": "Ausgewählte Mods aktivieren",
  "Seçili modları pasif yap ({0})": "Ausgewählte Mods deaktivieren ({0})",
  "Seçili modları pasif yap": "Ausgewählte Mods deaktivieren",
  "Aktif modu yukarı taşı": "Aktive Mod nach oben verschieben",
  "Aktif modu aşağı taşı": "Aktive Mod nach unten verschieben",
  "Aktif modlarda ara...": "Aktive Mods durchsuchen...",
  "Aktif modlar listesi": "Liste aktiver Mods",
  "Aktif mod yok. Çift tıklayarak veya sürükleyerek ekleyin.":
    "Keine aktiven Mods. Per Doppelklick oder Ziehen hinzufügen.",
  "Filtreyle eşleşen aktif mod bulunamadı.":
    "Keine aktiven Mods entsprechen dem Filter.",

  // Downloads
  "Sırada": "In Warteschlange",
  "İndiriliyor": "Wird heruntergeladen",
  "Kuruluyor": "Wird installiert",
  "İptal Edildi": "Abgebrochen",
  "İndirme Kuyruğu": "Download-Warteschlange",
  "{0} aktif / {1}": "{0} aktiv / {1}",
  "Tamamlananları Temizle": "Abgeschlossene entfernen",
  "SteamCMD Konsolu": "SteamCMD-Konsole",
  "({0} satır)": "({0} {0|Zeile|Zeilen})",
  "SteamCMD çıktısı burada canlı olarak görüntülenecek...":
    "Die SteamCMD-Ausgabe erscheint hier live...",
  "{0} konsol satırı panoya kopyalandı.":
    "{0} {0|Konsolenzeile|Konsolenzeilen} in die Zwischenablage kopiert.",
  "Konsol çıktısı panoya kopyalanamadı.":
    "Konsolenausgabe konnte nicht in die Zwischenablage kopiert werden.",
  "İndirmeler & SteamCMD Konsolu": "Downloads & SteamCMD-Konsole",
  "Geçen süre": "Verstrichene Zeit",
  "tamamlandı": "fertig",
  "indiriliyor": "lädt herunter",
  "sırada": "in Warteschlange",
  "hata": "fehlgeschlagen",
  "Şu an kuruluyor:": "Wird gerade installiert:",
  "Şu an indiriliyor:": "Wird gerade heruntergeladen:",
  "SteamCMD hazırlanıyor...": "SteamCMD wird vorbereitet...",
  "İndirme kuyruğu tamamlandı.": "Die Download-Warteschlange ist abgeschlossen.",
  "Aktif & Sırada ({0})": "Aktiv & Warteschlange ({0})",
  "Tamamlandı ({0})": "Fertig ({0})",
  "Hatalı ({0})": "Fehlgeschlagen ({0})",
  "Kuyrukta ara...": "Warteschlange durchsuchen...",
  "Aktif indirme yok": "Keine aktiven Downloads",
  "Steam Workshop veya Güncellemeler sekmesinden mod veya koleksiyon ekleyerek indirmeleri burada canlı takip edebilirsin.":
    "Füge Mods oder Kollektionen über den Tab Steam Workshop oder Updates hinzu und verfolge die Downloads hier live.",
  "Steam Workshop'a Git": "Zum Steam Workshop",
  "Güncellemeleri Gör": "Updates anzeigen",
  "Bu filtreyle eşleşen indirme kaydı yok.":
    "Keine Downloads entsprechen diesem Filter.",
  "Yeni satır geldiğinde otomatik aşağı kaydır":
    "Bei neuen Zeilen automatisch nach unten scrollen",
  "Oto-Kaydır": "Auto-Scroll",
  "Konsol çıktısını panoya kopyala":
    "Konsolenausgabe in die Zwischenablage kopieren",
  "Konsolu temizle": "Konsole leeren",
  "SteamCMD çıktısı indirme başladığında burada canlı olarak görüntülenecek...":
    "Die SteamCMD-Ausgabe erscheint hier live, sobald ein Download startet...",

  // Updates
  "Mevcut Sürüm": "Aktuelle Version",
  "Mod Güncellemeleri": "Mod-Updates",
  "güncelleme mevcut": "Updates verfügbar",
  "uyumlu": "kompatibel",
  "riskli / sürüm uyuşmuyor": "riskant / falsche Version",
  "geri alınabilir yedek": "wiederherstellbare Sicherungen",
  "Güncellemeleri Denetle": "Nach Updates suchen",
  "Yalnızca {0} uyumlu olarak işaretlenmiş modları güvenle günceller":
    "Aktualisiert sicher nur Mods, die als kompatibel mit {0} markiert sind",
  "Uyumluları Güncelle ({0})": "Kompatible aktualisieren ({0})",
  "Dikkat: Mevcut RimWorld sürüm etiketi olmayan veya belirsiz modları da günceller.":
    "Achtung: Aktualisiert auch Mods, deren Tag für die aktuelle RimWorld-Version fehlt oder unklar ist.",
  "Tümünü Güncelle ({0})": "Alle aktualisieren ({0})",
  "Güncelleme Olanlar ({0})": "Updates verfügbar ({0})",
  "{0} Uyumlu ({1})": "{0}-kompatibel ({1})",
  "Riskli / Uyumsuz ({0})": "Riskant / Inkompatibel ({0})",
  "Yedeği Olanlar / Geri Al ({0})": "Mit Sicherung / Wiederherstellen ({0})",
  "Mod adı, packageId veya ID ara...":
    "Name, packageId oder ID suchen...",
  "{0} indirme işlemi tamamlandı.":
    "{0} {0|Download|Downloads} abgeschlossen.",
  "({0} aktif / {1} toplam)": "({0} aktiv / {1} gesamt)",
  "İndirmeler & Konsolu Gör": "Downloads & Konsole anzeigen",
  "Güncellemeleri kontrol etmeye hazır": "Bereit für Update-Prüfung",
  "SteamCMD ile indirilen modlarınızın güncel olup olmadığını ve {0} sürümüyle uyumluluğunu tek tıkla denetleyin.":
    "Prüfe mit einem Klick, ob deine über SteamCMD heruntergeladenen Mods aktuell und mit {0} kompatibel sind.",
  "Tüm takip edilen modlar güncel!": "Alle verfolgten Mods sind aktuell!",
  "Bu filtreyle eşleşen mod bulunamadı.":
    "Keine Mods entsprechen diesem Filter.",
  "Tüm takip edilen modları göster ({0})":
    "Alle verfolgten Mods anzeigen ({0})",
  "Steam Workshop sekmesinde aç": "Im Tab Steam Workshop öffnen",
  "Yerel:": "Lokal:",
  "Etiket yok": "Keine Tags",
  "Yerel: {0}": "Lokal: {0}",
  "Yedek: {0}": "Sicherung: {0}",
  "{0} Uyumlu": "{0}-kompatibel",
  "{0} Etiketi Yok (Riskli)": "Kein {0}-Tag (Riskant)",
  "Sürüm Etiketi Belirsiz": "Versions-Tag unklar",
  "Sırada...": "In Warteschlange...",
  "Güncelle": "Aktualisieren",
  "Yine de Güncelle": "Trotzdem aktualisieren",
  "Güncelleme öncesi yedeği geri yükle":
    "Sicherung von vor dem Update wiederherstellen",
  "Geri Yükleniyor...": "Wird wiederhergestellt...",
  "Eski Sürüme Dön": "Alte Version wiederherstellen",
  "Her güncellemeden önce mevcut mod klasörünün otomatik yedeği alınır; bir güncelleme kaydını bozarsa “Eski Sürüme Dön” ile tek tıkla geri yükleyebilirsin.":
    "Vor jedem Update wird automatisch eine Sicherung des aktuellen Mod-Ordners angelegt. Falls ein Update deinen Spielstand beschädigt, kannst du über „Alte Version wiederherstellen“ mit einem Klick zurückkehren.",

  // Workshop catalog
  "{0}B": "{0} Tsd.",
  "Workshop ID kopyalandı: #{0}": "Workshop-ID kopiert: #{0}",
  "Limitsiz RimWorld Mod Kataloğu (45.000+ Mod)":
    "Unbegrenzter RimWorld-Mod-Katalog (45.000+ Mods)",
  "Steam'e giriş yapmadan ve 429 hız sınırına takılmadan tüm RimWorld Workshop modlarını milisaniyeler içinde ara ve SteamCMD ile tek tıkla indir. (~6 MB tek seferlik önbellek indirilir.)":
    "Durchsuche alle RimWorld-Workshop-Mods in Millisekunden — ganz ohne Steam-Anmeldung und ohne 429-Ratenlimit — und lade sie per Klick über SteamCMD herunter. (Lädt einmalig einen ~6 MB großen Cache herunter.)",
  "Katalog İndiriliyor...": "Katalog wird heruntergeladen...",
  "Kataloğu İndir ve Başlat": "Katalog herunterladen und starten",
  "Veya Web Tarayıcı Moduna Geç": "Oder zum Webbrowser-Modus wechseln",
  "45.000+ modda anında ara... (ad, yapımcı, packageId, Turkish)":
    "45.000+ Mods sofort durchsuchen... (Name, Autor, packageId)",
  "Sürüm filtresi": "Versionsfilter",
  "Kategori filtresi": "Kategoriefilter",
  "Çeviri": "Übersetzung",
  "Senaryo": "Szenario",
  "Aranıyor...": "Wird gesucht...",
  "{0} sonuç": "{0} {0|Ergebnis|Ergebnisse}",
  "Kataloğu Güncelle ({0} mod • Son güncelleme: {1})":
    "Katalog aktualisieren ({0} Mods • Zuletzt aktualisiert: {1})",
  "Kataloğu Güncelle": "Katalog aktualisieren",
  "Sonuç bulunamadı": "Keine Ergebnisse",
  "Farklı bir anahtar kelime deneyin veya sürüm/kategori filtresini “Tümü” yapın.":
    "Versuche ein anderes Stichwort oder stelle den Versions-/Kategoriefilter auf „Alle“.",
  "{0} Workshop bağımlılığı":
    "{0} {0|Workshop-Abhängigkeit|Workshop-Abhängigkeiten}",
  "{0} — Yeniden İndir": "{0} — Erneut herunterladen",
  "{0} — Kuyruğa Ekle": "{0} — Zur Warteschlange hinzufügen",
  "{0} indir": "{0} herunterladen",
  "Daha Fazla Yükle ({0} / {1})": "Mehr laden ({0} / {1})",
  "Önizleme için mod seç": "Mod für Vorschau auswählen",
  "Soldaki listeden herhangi bir moda tıklayarak kapak görselini, bağımlılıklarını ve açıklamasını anında görüntüle.":
    "Klicke auf eine beliebige Mod in der Liste links, um Titelbild, Abhängigkeiten und Beschreibung sofort anzuzeigen.",
  "Detaylar yükleniyor...": "Details werden geladen...",
  "Yapımcı: {0}": "Autor: {0}",
  "Workshop ID kopyala": "Workshop-ID kopieren",
  "Yeniden İndir": "Erneut herunterladen",
  "Kuyruğa Ekle": "Zur Warteschlange hinzufügen",
  "+ {0} Bağımlılıkla Ekle":
    "+ Mit {0} {0|Abhängigkeit|Abhängigkeiten} hinzufügen",
  "Yorumlar ve tartışmalar için Web Tarayıcı modunda aç":
    "Für Kommentare und Diskussionen im Webbrowser-Modus öffnen",
  "Web'de Aç": "Im Web öffnen",
  "{0} abone": "{0} Abonnenten",
  "Sürümler:": "Versionen:",
  "DLC Kurulu": "DLC installiert",
  "Resmi DLC": "Offizielles DLC",
  "İndir": "Herunterladen",
  "Açıklama yükleniyor...": "Beschreibung wird geladen...",
  "Bu mod için Steam Workshop açıklaması bulunamadı.":
    "Für diese Mod wurde keine Steam Workshop-Beschreibung gefunden.",

  // Workshop browser
  "Pencere kapatıldığında Steam Workshop görünümü devam edecek.":
    "Die Steam Workshop-Ansicht wird fortgesetzt, sobald das Fenster geschlossen wird.",
  "Steam Workshop yükleniyor...": "Steam Workshop wird geladen...",
  "İndiriliyor:": "Wird heruntergeladen:",
  "Workshop görünüm modu": "Workshop-Ansichtsmodus",
  "Katalog (Limitsiz)": "Katalog (Unbegrenzt)",
  "Web Tarayıcı": "Webbrowser",
  "Geri": "Zurück",
  "Workshop tarayıcısında geri git": "Im Workshop-Browser zurückgehen",
  "İleri": "Vorwärts",
  "Workshop tarayıcısında ileri git": "Im Workshop-Browser vorwärtsgehen",
  "Sayfayı Yenile": "Seite neu laden",
  "Workshop sayfasını yenile": "Workshop-Seite neu laden",
  "RimWorld Workshop Ana Sayfa": "RimWorld Workshop-Startseite",
  "RimWorld Workshop ana sayfasına dön":
    "Zur RimWorld Workshop-Startseite zurückkehren",
  "SteamCMD kurulu": "SteamCMD ist installiert",
  "SteamCMD Hazır": "SteamCMD bereit",
  "SteamCMD'yi indir ve otomatik kur":
    "SteamCMD herunterladen und automatisch installieren",
  "SteamCMD Kur": "SteamCMD installieren",
  "Workshop URL, Mod ID veya Koleksiyon ID yapıştırıp Enter'a basın...":
    "Workshop-URL, Mod-ID oder Kollektions-ID einfügen und Enter drücken...",
  "Koleksiyon": "Kollektion",
  "Workshop Öğesi #{0}": "Workshop-Eintrag #{0}",
  "Steam 429 alsa bile zengin API önizlemesini katalogda aç":
    "Vollständige Vorschau im Katalog öffnen, selbst wenn Steam 429 meldet",
  "Detay / Katalogda Gör": "Details / Im Katalog ansehen",
  "Tüm Koleksiyonu Ekle": "Gesamte Kollektion hinzufügen",

  // File dialogs
  "Beklenmeyen bir hata oluştu.": "Ein unerwarteter Fehler ist aufgetreten.",
  "RimPy / RimSort / ModsConfig XML Seç":
    "RimPy / RimSort / ModsConfig XML auswählen",
  "XML Mod Listesi": "XML-Mod-Liste",
  "Mod Listesini XML Olarak Kaydet": "Mod-Liste als XML speichern",
  "Player.log Dosyası Seç": "Player.log-Datei auswählen",
  "Log Dosyaları": "Log-Dateien",
  "Mevcut SteamCMD Çalıştırılabilir Dosyasını Seç":
    "Vorhandene ausführbare SteamCMD-Datei auswählen",
  "RimWorld Save (.rws) Seç": "RimWorld-Spielstand (.rws) auswählen",
  "İndirilebilir yeni bir güncelleme bulunamadı.":
    "Kein neues Update zum Herunterladen verfügbar.",

  // App update
  "Yeni RimRust sürümü mevcut: v{0}":
    "Eine neue RimRust-Version ist verfügbar: v{0}",
  "RimRust güncel (v{0}).": "RimRust ist aktuell (v{0}).",
  "Güncelleme denetlenemedi: {0}":
    "Nach Updates konnte nicht gesucht werden: {0}",
  "Güncelleme kurulamadı: {0}":
    "Update konnte nicht installiert werden: {0}",

  // Download messages
  "RimWorld Mod Kataloğu indiriliyor (~6 MB)...":
    "RimWorld-Mod-Katalog wird heruntergeladen (~6 MB)...",
  "Katalog hazır ({0} mod).": "Katalog bereit ({0} Mods).",
  "Katalog güncellenemedi: {0}":
    "Katalog konnte nicht aktualisiert werden: {0}",
  "Workshop indirme işlemi tamamlandı. Mod listesi yenileniyor...":
    "Workshop-Downloads abgeschlossen. Mod-Liste wird aktualisiert...",
  "SteamCMD indiriliyor ve kuruluyor...":
    "SteamCMD wird heruntergeladen und installiert...",
  "SteamCMD başarıyla kuruldu.": "SteamCMD wurde erfolgreich installiert.",
  "SteamCMD kurulumu başarısız: {0}":
    "SteamCMD-Installation fehlgeschlagen: {0}",
  "Koleksiyonda indirilebilir öğe bulunamadı.":
    "Die Kollektion enthält keine herunterladbaren Einträge.",
  "{0}: {1} mod kuyruğa ekleniyor...":
    "{0}: {1} {1|Mod wird|Mods werden} zur Warteschlange hinzugefügt...",
  "Koleksiyon #{0}": "Kollektion #{0}",
  "Koleksiyon çözümlenemedi: {0}":
    "Kollektion konnte nicht ausgelesen werden: {0}",
  "Workshop öğesi çözümlenemedi: {0}":
    "Workshop-Eintrag konnte nicht ausgelesen werden: {0}",
  "Sırada bekleniyor...": "Wartet in der Warteschlange...",
  "İndirme başlatılamadı: {0}":
    "Download konnte nicht gestartet werden: {0}",
  "Kullanıcı tarafından iptal edildi.": "Vom Benutzer abgebrochen.",
  "İndirme kuyruğu iptal edildi.": "Die Download-Warteschlange wurde abgebrochen.",
  "{0} mod için güncelleme mevcut.":
    "Für {0} {0|Mod ist ein Update|Mods sind Updates} verfügbar.",
  "Tüm takip edilen modlar güncel.": "Alle verfolgten Mods sind aktuell.",
  "Güncelleme kontrolü başarısız: {0}":
    "Update-Prüfung fehlgeschlagen: {0}",
  "\"{0}\" eski sürümüne geri yüklendi.":
    "„{0}“ wurde auf die alte Version zurückgesetzt.",
  "Mod #{0} eski sürümüne geri yüklendi.":
    "Mod #{0} wurde auf die alte Version zurückgesetzt.",
  "Geri yükleme başarısız: {0}": "Wiederherstellung fehlgeschlagen: {0}",

  // Mod list messages
  "Resmi oyun paketleri (Core / DLC) silinemez.":
    "Offizielle Spielpakete (Core / DLC) können nicht gelöscht werden.",
  "\"{0}\" silindi. Aktif listeden kaldırıldı (ModsConfig.xml için Ctrl+S).":
    "„{0}“ wurde gelöscht und aus der aktiven Liste entfernt (Ctrl+S zum Speichern der ModsConfig.xml).",
  "\"{0}\" silindi.": "„{0}“ wurde gelöscht.",
  "Mod silinemedi: {0}": "Mod konnte nicht gelöscht werden: {0}",
  "{0} mod tarandı ({1} aktif).":
    "{0} {0|Mod|Mods} gefunden ({1} aktiv).",
  "{0} aktif mod kurulu değil.":
    "{0} aktive {0|Mod ist|Mods sind} nicht installiert.",
  "Kaydedilmemiş değişikliklerin korundu.":
    "Deine ungespeicherten Änderungen wurden beibehalten.",
  "Tarama hatası: {0}": "Scan fehlgeschlagen: {0}",
  "Zaten son kaydedilen mod listesi yüklü.":
    "Die zuletzt gespeicherte Mod-Liste ist bereits geladen.",
  "Son kaydedilen sıralama geri yüklendi.":
    "Die zuletzt gespeicherte Liste wurde wiederhergestellt.",
  "Liste zaten yalnızca Core & resmi DLC'lerden oluşuyor.":
    "Die Liste enthält bereits nur Core und die offiziellen DLCs.",
  "Aktif liste temizlendi ({0} resmi paket bırakıldı).":
    "Aktive Liste geleert ({0} {0|offizielles Paket|offizielle Pakete} beibehalten).",
  "Aktif mod listesi temizlendi.": "Aktive Mod-Liste geleert.",
  "Sıralanacak yeterli aktif mod yok.":
    "Nicht genügend aktive Mods zum Sortieren.",
  "Sıralama tamamlandı ({0} uyarı var).":
    "Sortierung abgeschlossen ({0} {0|Warnung|Warnungen}).",
  "Mod sırası otomatik olarak düzenlendi.":
    "Die Mod-Reihenfolge wurde automatisch sortiert.",
  "Mod sırası zaten optimal durumda.":
    "Die Mod-Reihenfolge ist bereits optimal.",
  "Sıralama hatası: {0}": "Sortierung fehlgeschlagen: {0}",
  "ModsConfig.xml kaydedildi ({0} aktif mod).":
    "ModsConfig.xml gespeichert ({0} aktive {0|Mod|Mods}).",
  "ModsConfig.xml kaydedildi (Uyarı: Core aktif değil).":
    "ModsConfig.xml gespeichert (Warnung: Core ist nicht aktiv).",
  "Kaydetme hatası: {0}": "Speichern fehlgeschlagen: {0}",
  "Mod kurulu değil: {0}": "Mod ist nicht installiert: {0}",
  "{0} zaten aktif.": "{0} ist bereits aktiv.",
  "{0} aktif edildi.": "{0} wurde aktiviert.",

  // Profile messages
  "Profiller yüklenemedi: {0}":
    "Profile konnten nicht geladen werden: {0}",
  "\"{0}\" profili güncellendi ({1} mod).":
    "Profil „{0}“ aktualisiert ({1} {1|Mod|Mods}).",
  "\"{0}\" profili kaydedildi ({1} mod).":
    "Profil „{0}“ gespeichert ({1} {1|Mod|Mods}).",
  "Profil kaydedilemedi: {0}":
    "Profil konnte nicht gespeichert werden: {0}",
  "\"{0}\" profili silindi.": "Profil „{0}“ gelöscht.",
  "Profil silindi.": "Profil gelöscht.",
  "Profil silinemedi: {0}": "Profil konnte nicht gelöscht werden: {0}",
  "\"{0}\" yüklendi ({1} aktif, {2} kurulu değil).":
    "„{0}“ geladen ({1} aktiv, {2} nicht installiert).",
  "\"{0}\" profili yüklendi ({1} mod).":
    "Profil „{0}“ geladen ({1} {1|Mod|Mods}).",
  "{0} içe aktarıldı ({1} aktif, {2} eksik mod).":
    "{0} importiert ({1} aktiv, {2} fehlend).",
  "{0} listesi içe aktarıldı ({1} aktif mod).":
    "Liste {0} importiert ({1} aktive {1|Mod|Mods}).",
  "İçe aktarma hatası: {0}": "Import fehlgeschlagen: {0}",
  "Save (.rws) mod listesi yüklendi ({0} aktif, {1} eksik mod).":
    "Mod-Liste aus Spielstand (.rws) geladen ({0} aktiv, {1} fehlend).",
  "Save (.rws) mod listesi yüklendi ({0} aktif mod).":
    "Mod-Liste aus Spielstand (.rws) geladen ({0} aktive {0|Mod|Mods}).",
  "Save dosyası okunamadı: {0}":
    "Spielstand konnte nicht gelesen werden: {0}",
  "Mod listesi XML olarak dışa aktarıldı ({0} mod).":
    "Mod-Liste als XML exportiert ({0} {0|Mod|Mods}).",
  "Dışa aktarma hatası: {0}": "Export fehlgeschlagen: {0}",
  "Mod listesi Markdown olarak panoya kopyalandı ({0} mod).":
    "Mod-Liste als Markdown in die Zwischenablage kopiert ({0} {0|Mod|Mods}).",
  "Mod listesi metin olarak panoya kopyalandı ({0} mod).":
    "Mod-Liste als Text in die Zwischenablage kopiert ({0} {0|Mod|Mods}).",
  "Kopyalama hatası: {0}": "Kopieren fehlgeschlagen: {0}",
  "RimWorld başlatılıyor...": "RimWorld wird gestartet...",
  "Oyun başlatılamadı: {0}": "Spiel konnte nicht gestartet werden: {0}",
  "Log analiz edilemedi: {0}": "Log konnte nicht analysiert werden: {0}",
  "Kayıt geçmişi yüklenemedi: {0}":
    "Speicherverlauf konnte nicht geladen werden: {0}",
  "Geçmiş kaydı silindi.": "Verlaufseintrag gelöscht.",
  "Geçmiş kaydı silinemedi: {0}":
    "Verlaufseintrag konnte nicht gelöscht werden: {0}",
  "Özel sıralama kuralları yüklenemedi: {0}":
    "Eigene Sortierregeln konnten nicht geladen werden: {0}",
  "Özel sıralama kuralı eklendi.": "Eigene Sortierregel hinzugefügt.",
  "Kural eklenemedi: {0}": "Regel konnte nicht hinzugefügt werden: {0}",
  "Özel sıralama kuralı silindi.": "Eigene Sortierregel gelöscht.",
  "Kural silinemedi: {0}": "Regel konnte nicht gelöscht werden: {0}",

  // Relative times
  "Hiç güncellenmedi": "Nie aktualisiert",
  "Az önce": "Gerade eben",
  "{0} dk önce": "vor {0} Min.",
  "{0} sa önce": "vor {0} Std.",
  "{0} gün önce": "vor {0} {0|Tag|Tagen}",
};
