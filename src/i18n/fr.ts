import type { MessageKey } from ".";

/** French texts, keyed by the Turkish text used in the code. See `formatMessage` for `{0}`. */
export const fr: Record<MessageKey, string> = {
  // Shared
  "Kapat": "Fermer",
  "İptal": "Annuler",
  "İptal Et": "Annuler",
  "Temizle": "Effacer",
  "Yenile": "Actualiser",
  "Seç": "Parcourir",
  "Kopyala": "Copier",
  "Ekle": "Ajouter",
  "Aç": "Ouvrir",
  "Hata": "Erreur",
  "Hazır": "Prêt",
  "Kurulu": "Installé",
  "Aktif": "Actif",
  "Pasif": "Inactif",
  "Aktif Et": "Activer",
  "Pasif Yap": "Désactiver",
  "Tümü": "Tous",
  "Tümü ({0})": "Tous ({0})",
  "Hatalar ({0})": "Erreurs ({0})",
  "Uyarılar ({0})": "Avertissements ({0})",
  "Aramayı temizle": "Effacer la recherche",
  "{0} mod": "{0} {0|mod|mods}",
  "Açıklama": "Description",
  "Bağımlılıklar ({0})": "Dépendances ({0})",
  "Kaydediliyor...": "Enregistrement...",
  "Klasör açılamadı: {0}": "Impossible d'ouvrir le dossier : {0}",
  "Bağlantı açılamadı: {0}": "Impossible d'ouvrir le lien : {0}",
  "Panoya kopyalanamadı.": "Impossible de copier dans le presse-papiers.",
  "Önizleme görseli yok": "Aucune image d'aperçu",
  "{0} önizleme": "Aperçu de {0}",
  "Belirtilmemiş": "Non spécifié",

  // Status bar
  "Toplam": "Total",
  "Kaydedilmedi": "Non enregistré",
  "Taranıyor...": "Analyse en cours...",
  "Sıralanıyor...": "Tri en cours...",
  "Bildirimi kapat": "Fermer la notification",
  "Topluluk Sıralama Kurallarını yönetmek için tıklayın":
    "Cliquez pour gérer les règles de tri communautaires",
  "Kurallar Kapalı": "Règles désactivées",
  "Kurallar: {0}": "Règles : {0}",
  "Kural Yok": "Aucune règle",

  // Top bar
  "RimWorld Sürümü: {0}": "Version de RimWorld : {0}",
  "Ana sekmeler": "Onglets principaux",
  "Mod Yöneticisi": "Gestionnaire de mods",
  "Güncellemeler": "Mises à jour",
  "İndirmeler": "Téléchargements",
  "Varsayılan Liste": "Liste par défaut",
  "Hızlı profil seçici": "Sélecteur rapide de profil",
  "Kayıtlı Profiller": "Profils enregistrés",
  "Henüz kayıtlı profil yok.": "Aucun profil enregistré pour le moment.",
  "Profilleri Yönet...": "Gérer les profils...",
  "Oyun veya Config klasörü eksik. Ayarlamak için tıklayın.":
    "Le dossier du jeu ou de configuration est manquant. Cliquez pour le définir.",
  "Yol Ayarla": "Définir les chemins",
  "Geri Al (Ctrl+Z)": "Annuler (Ctrl+Z)",
  "Geri Al": "Annuler",
  "Yinele (Ctrl+Y)": "Rétablir (Ctrl+Y)",
  "Yinele": "Rétablir",
  "Doğrulama Sorunlarını Göster / Gizle":
    "Afficher / masquer les problèmes de validation",
  "{0|Sorun|Sorun}": "{0|Problème|Problèmes}",
  "Sorun Yok": "Aucun problème",
  "RimRust v{0} indirilebilir — yüklemek için tıklayın":
    "RimRust v{0} est disponible — cliquez pour installer",
  "v{0} Hazır": "v{0} prête",
  "Ayarlar": "Paramètres",

  // Delete mod
  "Modu Sil": "Supprimer le mod",
  "Modu Sil...": "Supprimer le mod...",
  "Silinecek Klasör": "Dossier à supprimer",
  "Bu mod Steam Workshop klasöründe ({0}). Steam aboneliğin devam ediyorsa Steam istemcisi modu tekrar indirebilir; kalıcı kaldırmak için Steam'den abonelikten çıkman gerekir.":
    "Ce mod se trouve dans le dossier Steam Workshop ({0}). Si vous êtes toujours abonné, Steam risque de le retélécharger. Pour le supprimer définitivement, désabonnez-vous sur Steam.",
  "Bu modun klasörü ({0}) ve varsa SteamCMD önbelleği kalıcı olarak silinecek. Bu işlem geri alınamaz.":
    "Le dossier de ce mod ({0}) ainsi que son cache SteamCMD éventuel seront définitivement supprimés. Cette action est irréversible.",
  "Workshop'ta Aç": "Ouvrir sur le Workshop",
  "Siliniyor...": "Suppression...",
  "Yine de Klasörü Sil": "Supprimer le dossier quand même",
  "Kalıcı Olarak Sil": "Supprimer définitivement",

  // Log analyzer
  "Player.log Hata Analizcisi": "Analyseur d'erreurs Player.log",
  "Player.log yolu aranıyor...": "Recherche de Player.log...",
  "Farklı Log Seç": "Choisir un autre journal",
  "Log analizcisini kapat": "Fermer l'analyseur de journal",
  "{0} satır": "{0} {0|ligne|lignes}",
  "Hata, stack trace veya mod ara...":
    "Rechercher une erreur, une trace d'appel ou un mod...",
  "Player.log analiz ediliyor...": "Analyse de Player.log...",
  "Player.log dosyası bulunamadı": "Fichier Player.log introuvable",
  "RimWorld henüz çalıştırılmamış olabilir veya yapılandırma yolu farklı bir klasörde olabilir. “Farklı Log Seç” ile manuel dosya seçebilirsiniz.":
    "RimWorld n'a peut-être pas encore été lancé, ou son dossier de configuration se trouve ailleurs. Utilisez « Choisir un autre journal » pour sélectionner un fichier manuellement.",
  "Arama filtresiyle eşleşen log kaydı bulunamadı.":
    "Aucune entrée du journal ne correspond à votre recherche.",
  "Bu kategoride hata veya uyarı bulunmadı.":
    "Aucune erreur ni aucun avertissement dans cette catégorie.",
  "Modu incele: {0}": "Afficher le mod : {0}",

  // Profiles
  "Mod Profilleri, İçe Aktarma & Kayıt Geçmişi":
    "Profils de mods, importation et historique",
  "Profilleri yönetin, RimPy XML veya RimWorld Save (.rws) içe aktarın ya da eski kayıtlara dönün.":
    "Gérez vos profils, importez un fichier RimPy XML ou une sauvegarde RimWorld (.rws), ou revenez à une liste précédente.",
  "Profilleri kapat": "Fermer les profils",
  "Profiller & İçe Aktar": "Profils et importation",
  "Kayıt Geçmişi (Diff)": "Historique (Diff)",
  "Yeni Profil Kaydet": "Enregistrer un nouveau profil",
  "Mevcut aktif liste:": "Liste active actuelle :",
  "mod": "mods",
  "Profil adı (örn. Ortaçağ 1.6, Combat Extended)":
    "Nom du profil (ex. Médiéval 1.6, Combat Extended)",
  "Açıklama (isteğe bağlı)": "Description (facultative)",
  "Mevcut Listeyi Profil Olarak Kaydet":
    "Enregistrer la liste actuelle comme profil",
  "Kayıtlı Profiller ({0})": "Profils enregistrés ({0})",
  "Henüz kayıtlı profil yok. Yukarıdan mevcut mod listenizi profil olarak kaydedebilirsiniz.":
    "Aucun profil enregistré. Vous pouvez enregistrer votre liste de mods actuelle ci-dessus.",
  "Seçili": "Sélectionné",
  "Güncellendi: {0}": "Mis à jour : {0}",
  "Yükle": "Charger",
  "Bu profili mevcut aktif mod listesiyle güncelle":
    "Mettre à jour ce profil avec la liste de mods active actuelle",
  "Üzerine Kaydet": "Écraser",
  "Profili sil": "Supprimer le profil",
  "{0} profilini sil": "Supprimer le profil {0}",
  "İçe & Dışa Aktarma (XML / Save .rws)":
    "Importation et exportation (XML / Sauvegarde .rws)",
  "RimPy / XML İçe Aktar": "Importer RimPy / XML",
  "Save (.rws) Dosyasından Çek": "Importer depuis une sauvegarde (.rws)",
  "XML Dışa Aktar": "Exporter en XML",
  "Metin Kopyala": "Copier en texte",
  "İçe aktarılan listede kurulu olmayan {0} mod bulundu":
    "{0} {0|mod|mods} de la liste importée {0|n'est pas installé|ne sont pas installés}",
  "Eksik Modları İndir ({0})": "Télécharger les mods manquants ({0})",
  "Eksik mod özetini kapat": "Fermer le résumé des mods manquants",
  "Workshop ID yok": "Aucun ID Workshop",
  "ModsConfig.xml Kayıt Geçmişi ({0})":
    "Historique d'enregistrement ModsConfig.xml ({0})",
  "Her kaydetmede otomatik anlık görüntü alınır. Mevcut listenle farkını inceleyip tek tıkla dönebilirsin.":
    "Un instantané est créé à chaque enregistrement. Comparez-le avec votre liste actuelle et revenez-y en un clic.",
  "Henüz kayıt geçmişi yok. Mod listeni kaydettiğinde (Ctrl+S) anlık görüntüler burada görünecek.":
    "Aucun historique d'enregistrement. Les instantanés apparaîtront ici lorsque vous enregistrerez votre liste de mods (Ctrl+S).",
  "+{0} eklenir": "+{0} {0|ajouté|ajoutés}",
  "-{0} çıkarılır": "-{0} {0|retiré|retirés}",
  "Mevcut liste ile aynı": "Identique à la liste actuelle",
  "Geçmiş liste yüklendi ({0} mod). Kaydetmek için Ctrl+S.":
    "Liste précédente chargée ({0} {0|mod|mods}). Appuyez sur Ctrl+S pour enregistrer.",
  "Bu Listeye Dön": "Revenir à cette liste",
  "Bu geçmiş kaydını sil": "Supprimer cette entrée de l'historique",
  "Geçmiş kaydını sil": "Supprimer l'entrée de l'historique",
  "Bu anlık görüntü şu anki aktif mod listenle aynı modları içeriyor.":
    "Cet instantané contient exactement les mêmes mods que votre liste active actuelle.",
  "Geri Dönünce Eklenecek ({0})": "Seront ajoutés ({0})",
  "Geri Dönünce Çıkarılacak ({0})": "Seront retirés ({0})",

  // Settings
  "RimWorld Oyun Klasörü": "Dossier du jeu RimWorld",
  "C:\\Program Files\\Epic Games\\RimWorld veya Steam\\...\\RimWorld":
    "C:\\Program Files\\Epic Games\\RimWorld ou Steam\\...\\RimWorld",
  "Yerel Modlar Klasörü (Mods)": "Dossier des mods locaux (Mods)",
  "Oyun klasörünü seçtiğinizde otomatik doldurulur (<Oyun>/Mods)":
    "Rempli automatiquement lors du choix du dossier du jeu (<Jeu>/Mods)",
  "Yapılandırma Klasörü (ModsConfig.xml)":
    "Dossier de configuration (ModsConfig.xml)",
  "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config":
    "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config",
  "Steam Workshop Klasörü (294100) — İsteğe Bağlı (Steam)":
    "Dossier Steam Workshop (294100) — Facultatif (Steam)",
  "Epic / GOG kullanıyorsanız boş bırakabilirsiniz":
    "Vous pouvez laisser ce champ vide si vous utilisez Epic Games / GOG",
  "RimWorld klasör yolları otomatik algılandı.":
    "Les dossiers RimWorld ont été détectés automatiquement.",
  "Klasör yolları algılanamadı.": "Impossible de détecter les dossiers.",
  "Mods ve Config yolları otomatik dolduruldu.":
    "Les chemins Mods et Config ont été remplis automatiquement.",
  "Klasör seçilemedi: {0}": "Impossible de sélectionner le dossier : {0}",
  "SteamCMD dosyası seçilemedi: {0}":
    "Impossible de sélectionner le fichier SteamCMD : {0}",
  "Topluluk kuralları güncellendi ({0} kural).":
    "Règles communautaires mises à jour ({0} {0|règle|règles}).",
  "Kurallar güncellenemedi: {0}":
    "Impossible de mettre à jour les règles : {0}",
  "Ayarlar kaydedilemedi: {0}":
    "Impossible d'enregistrer les paramètres : {0}",
  "İsteğe Bağlı": "Facultatif",
  "Ayarlanmadı": "Non défini",
  "Mevcut": "Trouvé",
  "Bulunamadı": "Introuvable",
  "Kontrol ediliyor...": "Vérification...",
  "RimRust Ayarları": "Paramètres de RimRust",
  "Oyun klasörlerini, SteamCMD yolunu ve sıralama seçeneklerini yapılandırın.":
    "Configurez les dossiers du jeu, le chemin de SteamCMD et les options de tri.",
  "Ayarları kapat": "Fermer les paramètres",
  "Dil": "Langue",
  "Arayüz Dili": "Langue de l'interface",
  "Seçtiğin anda uygulanır ve kaydedilir.":
    "Appliquée et enregistrée dès la sélection.",
  "Sistem Dili": "Langue du système",
  "Klasör Yolları": "Dossiers",
  "Algılanıyor...": "Détection...",
  "Otomatik Algıla": "Détection auto",
  "Sadece {0}'nü seçmen yeterli; Yerel Modlar ({1}) ve {2} klasörleri otomatik doldurulur. Epic Games / GOG kullanıyorsan Steam Workshop alanını boş bırakabilirsin.":
    "Il vous suffit de sélectionner le {0} ; les dossiers des mods locaux ({1}) et {2} sont remplis automatiquement. Si vous utilisez Epic Games / GOG, vous pouvez laisser le champ Steam Workshop vide.",
  "SteamCMD (İsteğe Bağlı)": "SteamCMD (Facultatif)",
  "Otomatik bulunamadı": "Non détecté",
  "Algılanan yol:": "Chemin détecté :",
  "Bilgisayarınızda zaten kurulu bir {0} varsa aşağıdan seçebilir veya Workshop panelinden tek tıkla kurabilirsiniz.":
    "Si {0} est déjà installé sur votre ordinateur, sélectionnez-le ci-dessous. Vous pouvez également l'installer en un clic depuis l'onglet Workshop.",
  "Örn. C:\\steamcmd\\steamcmd.exe (boşsa otomatik algılanır)":
    "Ex. C:\\steamcmd\\steamcmd.exe (détecté automatiquement si vide)",
  "Özel yolu temizle": "Effacer le chemin personnalisé",
  "Topluluk Sıralama Kuralları": "Règles de tri communautaires",
  "Sıralamada Topluluk Kurallarını Kullan":
    "Utiliser les règles communautaires lors du tri",
  "Modların kendi About.xml kurallarına ek olarak RimSort/RimPy topluluk sıralama veritabanını uygular.":
    "Applique la base de données communautaire RimSort/RimPy en plus des règles About.xml propres à chaque mod.",
  "{0} kural yüklü": "{0} {0|règle chargée|règles chargées}",
  "Yerel kural veritabanı henüz indirilmedi":
    "La base de données locale des règles n'a pas encore été téléchargée",
  "Son güncelleme: {0}": "Dernière mise à jour : {0}",
  "Güncelleniyor...": "Mise à jour...",
  "Kuralları Güncelle": "Mettre à jour les règles",
  "Kendi özel yükleme sırası kurallarınızı ({0} / {1}) yönetin.":
    "Gérez vos propres règles d'ordre de chargement ({0} / {1}).",
  "Özel Sıralama Kurallarını Yönet": "Gérer les règles personnalisées",
  "Oyun Başlatma Ayarları": "Paramètres de lancement du jeu",
  "Steam üzerinden başlat ({0})": "Lancer via Steam ({0})",
  "Epic Games / GOG için kapalı bırakın; RimWorld yürütülebilir dosyası doğrudan başlatılır.":
    "Laissez désactivé pour Epic Games / GOG ; l'exécutable RimWorld est alors lancé directement.",
  "Başlatma Argümanları (boşlukla ayrılmış)":
    "Arguments de lancement (séparés par des espaces)",
  "Uygulama Güncellemesi (RimRust v{0})":
    "Mise à jour de l'application (RimRust v{0})",
  "Güncel": "À jour",
  "v{0} mevcut": "v{0} disponible",
  "Denetleniyor...": "Vérification...",
  "Yüklü sürüm:": "Version installée :",
  "Yeni sürüm hazır:": "Nouvelle version disponible :",
  "Güncelleme Denetle": "Vérifier les mises à jour",
  "Kuruluyor ve yeniden başlatılıyor...":
    "Installation et redémarrage en cours...",
  "Güncelleme indiriliyor...": "Téléchargement de la mise à jour...",
  "Yeniden Başlatılıyor...": "Redémarrage...",
  "İndiriliyor...": "Téléchargement...",
  "İndir ve Yeniden Başlat": "Télécharger et redémarrer",
  "Güncelleme sırasında ayarların, profillerin, kayıt geçmişin ve mod yedeklerin eksiksiz korunur.":
    "Vos paramètres, profils, historique d'enregistrement et sauvegardes de mods sont intégralement conservés lors de la mise à jour.",
  "Kaydet ve Yeniden Tara": "Enregistrer et réanalyser",

  // Tools
  "Config dosyaları taranamadı: {0}":
    "Impossible d'analyser les fichiers de configuration : {0}",
  "todds başarıyla kuruldu.": "todds a été installé avec succès.",
  "todds kurulamadı: {0}": "Impossible d'installer todds : {0}",
  "todds başlatılamadı: {0}": "Impossible de démarrer todds : {0}",
  "DDS temizleme başlatılamadı: {0}":
    "Impossible de démarrer le nettoyage DDS : {0}",
  "todds işlemi iptal edildi.": "L'opération todds a été annulée.",
  "İptal edilemedi: {0}": "Impossible d'annuler : {0}",
  "{0} config dosyası silindi.":
    "{0} {0|fichier|fichiers} de configuration {0|supprimé|supprimés}.",
  "Config dosyaları silinemedi: {0}":
    "Impossible de supprimer les fichiers de configuration : {0}",
  "Dosya açılamadı: {0}": "Impossible d'ouvrir le fichier : {0}",
  "RimRust Bakım & Performans Araçları":
    "Outils de maintenance et de performance RimRust",
  "DDS doku optimizasyonu ile açılışı hızlandırın veya artık mod ayar dosyalarını temizleyin.":
    "Accélérez le démarrage grâce aux textures DDS ou nettoyez les fichiers de configuration de mods orphelins.",
  "Araçları kapat": "Fermer les outils",
  "DDS Doku Optimizasyonu (todds)": "Optimisation des textures DDS (todds)",
  "Artık Config Temizleyici (Mod_*.xml)":
    "Nettoyeur de configurations orphelines (Mod_*.xml)",
  "RimWorld her açılışta PNG mod dokularını CPU'da sıkıştırır. {0} ile dokuları bir kez {1} formatına çevirerek ({2} modu ile birlikte) oyun açılışını %50–70 hızlandırabilirsin.":
    "À chaque démarrage, RimWorld compresse les textures PNG des mods sur le CPU. Convertissez-les une seule fois au format {1} avec {0} (en combinaison avec le mod {2}) pour accélérer le lancement du jeu de 50 à 70 %.",
  "todds Durumu": "État de todds",
  "todds Hazır": "todds prêt",
  "todds Kurulu Değil": "todds non installé",
  "Kuruluyor...": "Installation...",
  "todds Kur": "Installer todds",
  "Kapsam": "Portée",
  "Aktif Modlar": "Mods actifs",
  "Tüm Modlar": "Tous les mods",
  "Kalite Profili": "Qualité",
  "Yüksek (BC7)": "Haute (BC7)",
  "Dengeli (BC3)": "Équilibrée (BC3)",
  "Hızlı (BC1)": "Rapide (BC1)",
  "DDS'ye Dönüştür": "Convertir en DDS",
  "DDS Dosyalarını Temizle (Geri Al)": "Supprimer les fichiers DDS (Annuler)",
  "Canlı Çıktı": "Sortie en direct",
  "Çalışıyor...": "En cours...",
  "Tamamlandı": "Terminé",
  "todds çıktısı işlem başlatıldığında burada canlı olarak görünecek...":
    "La sortie de todds apparaîtra ici en direct dès le démarrage d'une opération...",
  "Toplam:": "Total :",
  "Yetim (Kurulu Değil):": "Orphelins (non installés) :",
  "Yetim (Kurulu Değil)": "Orphelin (non installé)",
  "Tüm Yetimleri Seç ({0})": "Sélectionner tous les orphelins ({0})",
  "Seçimi Temizle": "Désélectionner tout",
  "Emin misin? ({0} sil)": "Confirmer ? (Supprimer {0})",
  "Seçilenleri Sil ({0})": "Supprimer la sélection ({0})",
  "Yetimler ({0})": "Orphelins ({0})",
  "Eşleşenler ({0})": "Associés ({0})",
  "Dosya veya mod adı ara...": "Rechercher un fichier ou un nom de mod...",
  "Config klasörü taranıyor...": "Analyse du dossier de configuration...",
  "Artık (yetim) mod config dosyası bulunmadı.":
    "Aucun fichier de configuration de mod orphelin trouvé.",
  "Bu filtreyle eşleşen Mod_*.xml dosyası yok.":
    "Aucun fichier Mod_*.xml ne correspond à ce filtre.",
  "Klasörde göster: {0}": "Afficher dans le dossier : {0}",
  "{0} dosyasını klasörde göster": "Afficher {0} dans son dossier",

  // User rules
  "Şundan Sonra Yükle (loadAfter)": "Charger après (loadAfter)",
  "Sonra Yükle": "Charger après",
  "Şundan Önce Yükle (loadBefore)": "Charger avant (loadBefore)",
  "Önce Yükle": "Charger avant",
  "En Üste Sabitle (loadTop)": "Épingler en haut (loadTop)",
  "En Üstte": "En haut",
  "En Alta Sabitle (loadBottom)": "Épingler en bas (loadBottom)",
  "En Altta": "En bas",
  "Özel Sıralama Kuralları": "Règles de tri personnalisées",
  "Otomatik sıralamada her zaman uygulanacak kişisel yükleme kuralları tanımlayın.":
    "Définissez vos propres règles d'ordre de chargement, appliquées à chaque tri automatique.",
  "Yeni Kural Ekle": "Ajouter une nouvelle règle",
  "Kaynak Mod": "Mod source",
  "Mod seçin...": "Sélectionner un mod...",
  "Kural Türü": "Type de règle",
  "Hedef Mod": "Mod cible",
  "Hedef mod seçin...": "Sélectionner un mod cible...",
  "Not (isteğe bağlı — örn. yama çakışması nedeniyle)":
    "Note (facultative — ex. conflit de patch)",
  "Kural Ekle": "Ajouter la règle",
  "Kayıtlı Kurallar ({0})": "Règles enregistrées ({0})",
  "Henüz özel sıralama kuralı tanımlanmadı. Yukarıdan veya herhangi bir moda sağ tıklayıp “Özel Sıralama Kuralı...” seçerek ekleyebilirsiniz.":
    "Aucune règle personnalisée définie. Ajoutez-en une ci-dessus ou faites un clic droit sur un mod puis sélectionnez « Règle de tri personnalisée... ».",
  "Kuralı sil": "Supprimer la règle",

  // Action sidebar
  "Liste": "Liste",
  "ModsConfig.xml dosyasına kaydet (Ctrl+S)":
    "Enregistrer dans ModsConfig.xml (Ctrl+S)",
  "Kaydediliyor": "Enregistrement",
  "Kaydet": "Enregistrer",
  "Bağımlılıklar + Topluluk Kuralları ile otomatik sırala":
    "Trier automatiquement selon les dépendances et les règles communautaires",
  "Sadece mod About.xml kuralları ile otomatik sırala":
    "Trier automatiquement uniquement selon les règles About.xml des mods",
  "Sırala": "Trier",
  "Mod klasörlerini yeniden tara": "Réanalyser les dossiers de mods",
  "Son kaydedilen ModsConfig.xml durumuna geri dön":
    "Revenir au dernier état enregistré de ModsConfig.xml",
  "Geri Yükle": "Restaurer",
  "Yalnızca Core ve resmi DLC'leri aktif bırak":
    "Ne garder actifs que Core et les DLC officiels",
  "Araçlar": "Outils",
  "Mod Profilleri ve RimPy XML İçe/Dışa Aktarma":
    "Profils de mods et importation/exportation RimPy XML",
  "Profiller": "Profils",
  "Log İncele": "Voir le journal",
  "DDS Doku Optimizasyonu (todds) ve Artık Config Temizleyici":
    "Optimisation des textures DDS (todds) et nettoyeur de configurations orphelines",
  "RimWorld'ü başlat": "Lancer RimWorld",
  "Başlatılıyor...": "Lancement...",
  "Oyunu Başlat": "Lancer le jeu",

  // Issues drawer
  "Kurulu Değil": "Non installé",
  "Eksik Bağımlılık": "Dépendance manquante",
  "Uyumsuz Mod": "Mod incompatible",
  "Sürüm Uyumsuz": "Version incompatible",
  "Sıralama Hatası": "Erreur d'ordre de chargement",
  "Çift PackageId": "PackageId en double",
  "Bağımlılık Döngüsü": "Cycle de dépendances",
  "Doğrulama sorunları paneli": "Panneau des problèmes de validation",
  "Doğrulama & Sıralama Sorunları": "Problèmes de validation et de tri",
  "Kurulu olmayan modları aktif listeden çıkar":
    "Retirer de la liste active les mods non installés",
  "Kurulu Olmayanları Çıkar ({0})": "Retirer les non installés ({0})",
  "Tüm Eksikleri İndir ({0})": "Tout télécharger ({0})",
  "Sorunlar panelini kapat": "Fermer le panneau des problèmes",
  "Aktif mod listesinde bu kategoride sorun bulunmadı.":
    "Aucun problème dans cette catégorie pour la liste de mods active.",
  "SteamCMD ile indir (#{0})": "Télécharger avec SteamCMD (#{0})",
  "İndir (SteamCMD)": "Télécharger (SteamCMD)",
  "Sıralama Uyarısı": "Avertissement de tri",

  // Context menu
  "Kopyalandı: {0}": "Copié : {0}",
  "{0} işlemleri": "Actions pour {0}",
  "Mod Klasörünü Aç": "Ouvrir le dossier du mod",
  "Steam Workshop'ta Aç": "Ouvrir sur Steam Workshop",
  "packageId Kopyala": "Copier le packageId",
  "Workshop'ta TR Çeviri Ara": "Chercher une traduction turque sur le Workshop",
  "Özel Sıralama Kuralı...": "Règle de tri personnalisée...",
  "Mod Ayar Dosyaları (Config)": "Fichiers de configuration du mod",
  "Renk Etiketi Ata": "Attribuer une étiquette de couleur",
  "Renk etiketini temizle": "Effacer l'étiquette de couleur",
  "Altın (Çekirdek)": "Or (Noyau)",
  "Zümrüt (İçerik)": "Émeraude (Contenu)",
  "Mavi (Arayüz / QoL)": "Bleu (Interface / QoL)",
  "Mor (Kütüphane)": "Violet (Bibliothèque)",
  "Kırmızı (Dikkat)": "Rouge (Attention)",
  "Turuncu (Test)": "Orange (Test)",

  // Mod details and rows
  "Mod seçilmedi": "Aucun mod sélectionné",
  "Detaylarını, bağımlılıklarını ve önizlemesini görmek için listeden bir mod seçin.":
    "Sélectionnez un mod dans la liste pour afficher ses détails, ses dépendances et son aperçu.",
  "Eksik": "Manquant",
  "Renk etiketi": "Étiquette de couleur",
  "Geliştirici:": "Auteur :",
  "Bilinmiyor": "Inconnu",
  "Mod klasörünü aç": "Ouvrir le dossier du mod",
  "Steam Workshop sayfasını aç": "Ouvrir la page Steam Workshop",
  "Steam Workshop'ta bu mod için Türkçe çeviri ara":
    "Chercher une traduction turque de ce mod sur Steam Workshop",
  "Kopyalamak için tıklayın": "Cliquez pour copier",
  "Sürümler": "Versions",
  "RimWorld v{0} sürümü listelenmiyor.":
    "RimWorld v{0} n'est pas répertoriée.",
  "Uyarılar & Sorunlar": "Avertissements et problèmes",
  "İndirme sayfasını aç": "Ouvrir la page de téléchargement",
  "Uyumsuz Modlar ({0})": "Mods incompatibles ({0})",
  "Bu mod için açıklama bulunmuyor.": "Aucune description pour ce mod.",
  "Bu mod aktif listende ama kurulu değil. Kurunca aynı sırada yerini alır. Artık istemiyorsan Pasif Yap ile listeden çıkarabilirsin.":
    "Ce mod figure dans votre liste active mais n'est pas installé. Une fois installé, il reprendra cette position. Si vous n'en voulez plus, retirez-le avec Désactiver.",
  "Sürüm uyumsuz (Desteklenen: {0})":
    "Version incompatible (prises en charge : {0})",
  "About.xml uyarısı: {0}": "Avertissement About.xml : {0}",

  // Mod lists
  "Kaynak filtresi": "Filtre par source",
  "Resmi": "Officiel",
  "Yerel": "Local",
  "Sürüm uyumluluğu filtresi": "Filtre de compatibilité de version",
  "Tüm Sürümler": "Toutes les versions",
  "Uyumlu": "Compatible",
  "Uyumsuz": "Incompatible",
  "Renk filtresi: {0}": "Filtre de couleur : {0}",
  "Pasif Modlar": "Mods inactifs",
  "Buraya bırak → Pasif Yap": "Déposer ici → Désactiver",
  "Buraya bırak → Aktif Et": "Déposer ici → Activer",
  "Pasif modlarda ara... (Ctrl+F)":
    "Rechercher dans les mods inactifs... (Ctrl+F)",
  "Pasif modlar listesi": "Liste des mods inactifs",
  "Gösterilecek pasif mod yok.": "Aucun mod inactif à afficher.",
  "Seçili modları aktif et ({0})": "Activer les mods sélectionnés ({0})",
  "Seçili modları aktif et": "Activer les mods sélectionnés",
  "Seçili modları pasif yap ({0})": "Désactiver les mods sélectionnés ({0})",
  "Seçili modları pasif yap": "Désactiver les mods sélectionnés",
  "Aktif modu yukarı taşı": "Monter le mod actif",
  "Aktif modu aşağı taşı": "Descendre le mod actif",
  "Aktif modlarda ara...": "Rechercher dans les mods actifs...",
  "Aktif modlar listesi": "Liste des mods actifs",
  "Aktif mod yok. Çift tıklayarak veya sürükleyerek ekleyin.":
    "Aucun mod actif. Double-cliquez ou faites glisser des mods pour les ajouter.",
  "Filtreyle eşleşen aktif mod bulunamadı.":
    "Aucun mod actif ne correspond au filtre.",

  // Downloads
  "Sırada": "En attente",
  "İndiriliyor": "Téléchargement",
  "Kuruluyor": "Installation",
  "İptal Edildi": "Annulé",
  "İndirme Kuyruğu": "File de téléchargement",
  "{0} aktif / {1}": "{0} {0|actif|actifs} / {1}",
  "Tamamlananları Temizle": "Effacer les terminés",
  "SteamCMD Konsolu": "Console SteamCMD",
  "({0} satır)": "({0} {0|ligne|lignes})",
  "SteamCMD çıktısı burada canlı olarak görüntülenecek...":
    "La sortie de SteamCMD s'affichera ici en direct...",
  "{0} konsol satırı panoya kopyalandı.":
    "{0} {0|ligne|lignes} de console {0|copiée|copiées} dans le presse-papiers.",
  "Konsol çıktısı panoya kopyalanamadı.":
    "Impossible de copier la sortie de la console dans le presse-papiers.",
  "İndirmeler & SteamCMD Konsolu": "Téléchargements et console SteamCMD",
  "Geçen süre": "Temps écoulé",
  "tamamlandı": "terminé",
  "indiriliyor": "en cours",
  "sırada": "en attente",
  "hata": "échec",
  "Şu an kuruluyor:": "Installation en cours :",
  "Şu an indiriliyor:": "Téléchargement en cours :",
  "SteamCMD hazırlanıyor...": "Préparation de SteamCMD...",
  "İndirme kuyruğu tamamlandı.": "La file de téléchargement est terminée.",
  "Aktif & Sırada ({0})": "Actifs et en attente ({0})",
  "Tamamlandı ({0})": "Terminés ({0})",
  "Hatalı ({0})": "Échoués ({0})",
  "Kuyrukta ara...": "Rechercher dans la file...",
  "Aktif indirme yok": "Aucun téléchargement actif",
  "Steam Workshop veya Güncellemeler sekmesinden mod veya koleksiyon ekleyerek indirmeleri burada canlı takip edebilirsin.":
    "Ajoutez des mods ou des collections depuis Steam Workshop ou l'onglet Mises à jour pour suivre les téléchargements ici en direct.",
  "Steam Workshop'a Git": "Aller sur Steam Workshop",
  "Güncellemeleri Gör": "Voir les mises à jour",
  "Bu filtreyle eşleşen indirme kaydı yok.":
    "Aucun téléchargement ne correspond à ce filtre.",
  "Yeni satır geldiğinde otomatik aşağı kaydır":
    "Défiler automatiquement vers le bas à chaque nouvelle ligne",
  "Oto-Kaydır": "Défilement auto",
  "Konsol çıktısını panoya kopyala":
    "Copier la sortie de la console dans le presse-papiers",
  "Konsolu temizle": "Effacer la console",
  "SteamCMD çıktısı indirme başladığında burada canlı olarak görüntülenecek...":
    "La sortie de SteamCMD apparaîtra ici en direct dès le début d'un téléchargement...",

  // Updates
  "Mevcut Sürüm": "Version actuelle",
  "Mod Güncellemeleri": "Mises à jour des mods",
  "güncelleme mevcut": "mises à jour disponibles",
  "uyumlu": "compatibles",
  "riskli / sürüm uyuşmuyor": "risqués / version incompatible",
  "geri alınabilir yedek": "sauvegardes restaurables",
  "Güncellemeleri Denetle": "Vérifier les mises à jour",
  "Yalnızca {0} uyumlu olarak işaretlenmiş modları güvenle günceller":
    "Met à jour en toute sécurité uniquement les mods marqués comme compatibles avec {0}",
  "Uyumluları Güncelle ({0})": "Mettre à jour les compatibles ({0})",
  "Dikkat: Mevcut RimWorld sürüm etiketi olmayan veya belirsiz modları da günceller.":
    "Attention : met également à jour les mods sans étiquette pour la version actuelle de RimWorld ou dont la compatibilité est incertaine.",
  "Tümünü Güncelle ({0})": "Tout mettre à jour ({0})",
  "Güncelleme Olanlar ({0})": "Mises à jour disponibles ({0})",
  "{0} Uyumlu ({1})": "Compatibles {0} ({1})",
  "Riskli / Uyumsuz ({0})": "Risqués / Incompatibles ({0})",
  "Yedeği Olanlar / Geri Al ({0})": "Avec sauvegarde / Restaurer ({0})",
  "Mod adı, packageId veya ID ara...":
    "Rechercher un nom, packageId ou ID...",
  "{0} indirme işlemi tamamlandı.":
    "{0} {0|téléchargement terminé|téléchargements terminés}.",
  "({0} aktif / {1} toplam)": "({0} {0|actif|actifs} / {1} au total)",
  "İndirmeler & Konsolu Gör": "Voir les téléchargements et la console",
  "Güncellemeleri kontrol etmeye hazır":
    "Prêt à vérifier les mises à jour",
  "SteamCMD ile indirilen modlarınızın güncel olup olmadığını ve {0} sürümüyle uyumluluğunu tek tıkla denetleyin.":
    "Vérifiez en un clic si vos mods téléchargés avec SteamCMD sont à jour et compatibles avec la version {0}.",
  "Tüm takip edilen modlar güncel!":
    "Tous les mods suivis sont à jour !",
  "Bu filtreyle eşleşen mod bulunamadı.":
    "Aucun mod ne correspond à ce filtre.",
  "Tüm takip edilen modları göster ({0})":
    "Afficher tous les mods suivis ({0})",
  "Steam Workshop sekmesinde aç": "Ouvrir dans l'onglet Steam Workshop",
  "Yerel:": "Local :",
  "Etiket yok": "Aucune étiquette",
  "Yerel: {0}": "Local : {0}",
  "Yedek: {0}": "Sauvegarde : {0}",
  "{0} Uyumlu": "Compatible {0}",
  "{0} Etiketi Yok (Riskli)": "Sans étiquette {0} (Risqué)",
  "Sürüm Etiketi Belirsiz": "Étiquette de version incertaine",
  "Sırada...": "En attente...",
  "Güncelle": "Mettre à jour",
  "Yine de Güncelle": "Mettre à jour quand même",
  "Güncelleme öncesi yedeği geri yükle":
    "Restaurer la sauvegarde effectuée avant la mise à jour",
  "Geri Yükleniyor...": "Restauration...",
  "Eski Sürüme Dön": "Restaurer l'ancienne version",
  "Her güncellemeden önce mevcut mod klasörünün otomatik yedeği alınır; bir güncelleme kaydını bozarsa “Eski Sürüme Dön” ile tek tıkla geri yükleyebilirsin.":
    "Une sauvegarde automatique du dossier du mod est effectuée avant chaque mise à jour. Si une mise à jour casse votre partie, revenez en arrière en un clic via « Restaurer l'ancienne version ».",

  // Workshop catalog
  "{0}B": "{0} k",
  "Workshop ID kopyalandı: #{0}": "ID Workshop copié : #{0}",
  "Limitsiz RimWorld Mod Kataloğu (45.000+ Mod)":
    "Catalogue illimité de mods RimWorld (45 000+ mods)",
  "Steam'e giriş yapmadan ve 429 hız sınırına takılmadan tüm RimWorld Workshop modlarını milisaniyeler içinde ara ve SteamCMD ile tek tıkla indir. (~6 MB tek seferlik önbellek indirilir.)":
    "Recherchez tous les mods du Steam Workshop RimWorld en quelques millisecondes, sans connexion Steam ni limite 429, et téléchargez-les en un clic via SteamCMD. (Télécharge un cache unique d'environ 6 Mo.)",
  "Katalog İndiriliyor...": "Téléchargement du catalogue...",
  "Kataloğu İndir ve Başlat": "Télécharger le catalogue et démarrer",
  "Veya Web Tarayıcı Moduna Geç": "Ou passer en mode navigateur Web",
  "45.000+ modda anında ara... (ad, yapımcı, packageId, Turkish)":
    "Rechercher parmi 45 000+ mods... (nom, auteur, packageId)",
  "Sürüm filtresi": "Filtre par version",
  "Kategori filtresi": "Filtre par catégorie",
  "Çeviri": "Traduction",
  "Senaryo": "Scénario",
  "Aranıyor...": "Recherche...",
  "{0} sonuç": "{0} {0|résultat|résultats}",
  "Kataloğu Güncelle ({0} mod • Son güncelleme: {1})":
    "Mettre à jour le catalogue ({0} mods • Dernière mise à jour : {1})",
  "Kataloğu Güncelle": "Mettre à jour le catalogue",
  "Sonuç bulunamadı": "Aucun résultat",
  "Farklı bir anahtar kelime deneyin veya sürüm/kategori filtresini “Tümü” yapın.":
    "Essayez un autre mot-clé ou réglez le filtre de version/catégorie sur « Tous ».",
  "{0} Workshop bağımlılığı": "{0} {0|dépendance|dépendances} Workshop",
  "{0} — Yeniden İndir": "{0} — Retélécharger",
  "{0} — Kuyruğa Ekle": "{0} — Ajouter à la file",
  "{0} indir": "Télécharger {0}",
  "Daha Fazla Yükle ({0} / {1})": "Charger plus ({0} / {1})",
  "Önizleme için mod seç": "Sélectionnez un mod pour l'aperçu",
  "Soldaki listeden herhangi bir moda tıklayarak kapak görselini, bağımlılıklarını ve açıklamasını anında görüntüle.":
    "Cliquez sur n'importe quel mod dans la liste à gauche pour afficher immédiatement son image de couverture, ses dépendances et sa description.",
  "Detaylar yükleniyor...": "Chargement des détails...",
  "Yapımcı: {0}": "Auteur : {0}",
  "Workshop ID kopyala": "Copier l'ID Workshop",
  "Yeniden İndir": "Retélécharger",
  "Kuyruğa Ekle": "Ajouter à la file",
  "+ {0} Bağımlılıkla Ekle": "+ Ajouter avec {0} {0|dépendance|dépendances}",
  "Yorumlar ve tartışmalar için Web Tarayıcı modunda aç":
    "Ouvrir en mode navigateur Web pour voir les commentaires et discussions",
  "Web'de Aç": "Ouvrir sur le Web",
  "{0} abone": "{0} abonnés",
  "Sürümler:": "Versions :",
  "DLC Kurulu": "DLC installé",
  "Resmi DLC": "DLC officiel",
  "İndir": "Télécharger",
  "Açıklama yükleniyor...": "Chargement de la description...",
  "Bu mod için Steam Workshop açıklaması bulunamadı.":
    "Aucune description Steam Workshop trouvée pour ce mod.",

  // Workshop browser
  "Pencere kapatıldığında Steam Workshop görünümü devam edecek.":
    "La vue Steam Workshop reprendra une fois la fenêtre fermée.",
  "Steam Workshop yükleniyor...": "Chargement de Steam Workshop...",
  "İndiriliyor:": "Téléchargement :",
  "Workshop görünüm modu": "Mode d'affichage du Workshop",
  "Katalog (Limitsiz)": "Catalogue (Illimité)",
  "Web Tarayıcı": "Navigateur Web",
  "Geri": "Précédent",
  "Workshop tarayıcısında geri git":
    "Revenir en arrière dans le navigateur Workshop",
  "İleri": "Suivant",
  "Workshop tarayıcısında ileri git":
    "Avancer dans le navigateur Workshop",
  "Sayfayı Yenile": "Actualiser la page",
  "Workshop sayfasını yenile": "Actualiser la page du Workshop",
  "RimWorld Workshop Ana Sayfa": "Accueil Steam Workshop RimWorld",
  "RimWorld Workshop ana sayfasına dön":
    "Revenir à la page d'accueil du Steam Workshop RimWorld",
  "SteamCMD kurulu": "SteamCMD est installé",
  "SteamCMD Hazır": "SteamCMD prêt",
  "SteamCMD'yi indir ve otomatik kur":
    "Télécharger et installer SteamCMD automatiquement",
  "SteamCMD Kur": "Installer SteamCMD",
  "Workshop URL, Mod ID veya Koleksiyon ID yapıştırıp Enter'a basın...":
    "Collez une URL Workshop, un ID de mod ou de collection et appuyez sur Entrée...",
  "Koleksiyon": "Collection",
  "Workshop Öğesi #{0}": "Élément Workshop #{0}",
  "Steam 429 alsa bile zengin API önizlemesini katalogda aç":
    "Ouvrir l'aperçu complet dans le catalogue, même si Steam renvoie une erreur 429",
  "Detay / Katalogda Gör": "Détails / Voir dans le catalogue",
  "Tüm Koleksiyonu Ekle": "Ajouter toute la collection",

  // File dialogs
  "Beklenmeyen bir hata oluştu.": "Une erreur inattendue s'est produite.",
  "RimPy / RimSort / ModsConfig XML Seç":
    "Sélectionner un fichier XML RimPy / RimSort / ModsConfig",
  "XML Mod Listesi": "Liste de mods XML",
  "Mod Listesini XML Olarak Kaydet": "Enregistrer la liste de mods en XML",
  "Player.log Dosyası Seç": "Sélectionner un fichier Player.log",
  "Log Dosyaları": "Fichiers journaux",
  "Mevcut SteamCMD Çalıştırılabilir Dosyasını Seç":
    "Sélectionner un exécutable SteamCMD existant",
  "RimWorld Save (.rws) Seç":
    "Sélectionner une sauvegarde RimWorld (.rws)",
  "İndirilebilir yeni bir güncelleme bulunamadı.":
    "Aucune nouvelle mise à jour disponible au téléchargement.",

  // App update
  "Yeni RimRust sürümü mevcut: v{0}":
    "Une nouvelle version de RimRust est disponible : v{0}",
  "RimRust güncel (v{0}).": "RimRust est à jour (v{0}).",
  "Güncelleme denetlenemedi: {0}":
    "Impossible de vérifier les mises à jour : {0}",
  "Güncelleme kurulamadı: {0}":
    "Impossible d'installer la mise à jour : {0}",

  // Download messages
  "RimWorld Mod Kataloğu indiriliyor (~6 MB)...":
    "Téléchargement du catalogue de mods RimWorld (~6 Mo)...",
  "Katalog hazır ({0} mod).": "Catalogue prêt ({0} mods).",
  "Katalog güncellenemedi: {0}":
    "Impossible de mettre à jour le catalogue : {0}",
  "Workshop indirme işlemi tamamlandı. Mod listesi yenileniyor...":
    "Téléchargements Workshop terminés. Actualisation de la liste de mods...",
  "SteamCMD indiriliyor ve kuruluyor...":
    "Téléchargement et installation de SteamCMD...",
  "SteamCMD başarıyla kuruldu.": "SteamCMD a été installé avec succès.",
  "SteamCMD kurulumu başarısız: {0}":
    "Échec de l'installation de SteamCMD : {0}",
  "Koleksiyonda indirilebilir öğe bulunamadı.":
    "Aucun élément téléchargeable trouvé dans cette collection.",
  "{0}: {1} mod kuyruğa ekleniyor...":
    "{0} : ajout de {1} {1|mod|mods} à la file d'attente...",
  "Koleksiyon #{0}": "Collection #{0}",
  "Koleksiyon çözümlenemedi: {0}": "Impossible de lire la collection : {0}",
  "Workshop öğesi çözümlenemedi: {0}":
    "Impossible de lire l'élément Workshop : {0}",
  "Sırada bekleniyor...": "En attente dans la file...",
  "İndirme başlatılamadı: {0}": "Impossible de démarrer le téléchargement : {0}",
  "Kullanıcı tarafından iptal edildi.": "Annulé par l'utilisateur.",
  "İndirme kuyruğu iptal edildi.": "La file de téléchargement a été annulée.",
  "{0} mod için güncelleme mevcut.":
    "{0} {0|mod dispose|mods disposent} d'une mise à jour.",
  "Tüm takip edilen modlar güncel.": "Tous les mods suivis sont à jour.",
  "Güncelleme kontrolü başarısız: {0}":
    "Échec de la vérification des mises à jour : {0}",
  "\"{0}\" eski sürümüne geri yüklendi.":
    "« {0} » a été restauré à son ancienne version.",
  "Mod #{0} eski sürümüne geri yüklendi.":
    "Le mod #{0} a été restauré à son ancienne version.",
  "Geri yükleme başarısız: {0}": "Échec de la restauration : {0}",

  // Mod list messages
  "Resmi oyun paketleri (Core / DLC) silinemez.":
    "Les contenus officiels du jeu (Core / DLC) ne peuvent pas être supprimés.",
  "\"{0}\" silindi. Aktif listeden kaldırıldı (ModsConfig.xml için Ctrl+S).":
    "« {0} » a été supprimé et retiré de la liste active (Ctrl+S pour enregistrer ModsConfig.xml).",
  "\"{0}\" silindi.": "« {0} » a été supprimé.",
  "Mod silinemedi: {0}": "Impossible de supprimer le mod : {0}",
  "{0} mod tarandı ({1} aktif).":
    "{0} {0|mod trouvé|mods trouvés} ({1} {1|actif|actifs}).",
  "{0} aktif mod kurulu değil.":
    "{0} {0|mod actif n'est pas installé|mods actifs ne sont pas installés}.",
  "Kaydedilmemiş değişikliklerin korundu.":
    "Vos modifications non enregistrées ont été conservées.",
  "Tarama hatası: {0}": "Erreur lors de l'analyse : {0}",
  "Zaten son kaydedilen mod listesi yüklü.":
    "La dernière liste de mods enregistrée est déjà chargée.",
  "Son kaydedilen sıralama geri yüklendi.":
    "Le dernier ordre enregistré a été restauré.",
  "Liste zaten yalnızca Core & resmi DLC'lerden oluşuyor.":
    "La liste ne contient déjà que Core et les DLC officiels.",
  "Aktif liste temizlendi ({0} resmi paket bırakıldı).":
    "Liste active effacée ({0} {0|pack officiel conservé|packs officiels conservés}).",
  "Aktif mod listesi temizlendi.": "Liste de mods active effacée.",
  "Sıralanacak yeterli aktif mod yok.":
    "Pas assez de mods actifs pour effectuer un tri.",
  "Sıralama tamamlandı ({0} uyarı var).":
    "Tri terminé ({0} {0|avertissement|avertissements}).",
  "Mod sırası otomatik olarak düzenlendi.":
    "L'ordre des mods a été trié automatiquement.",
  "Mod sırası zaten optimal durumda.":
    "L'ordre des mods est déjà optimal.",
  "Sıralama hatası: {0}": "Erreur de tri : {0}",
  "ModsConfig.xml kaydedildi ({0} aktif mod).":
    "ModsConfig.xml enregistré ({0} {0|mod actif|mods actifs}).",
  "ModsConfig.xml kaydedildi (Uyarı: Core aktif değil).":
    "ModsConfig.xml enregistré (avertissement : Core n'est pas actif).",
  "Kaydetme hatası: {0}": "Erreur lors de l'enregistrement : {0}",
  "Mod kurulu değil: {0}": "Mod non installé : {0}",
  "{0} zaten aktif.": "{0} est déjà actif.",
  "{0} aktif edildi.": "{0} a été activé.",

  // Profile messages
  "Profiller yüklenemedi: {0}": "Impossible de charger les profils : {0}",
  "\"{0}\" profili güncellendi ({1} mod).":
    "Profil « {0} » mis à jour ({1} {1|mod|mods}).",
  "\"{0}\" profili kaydedildi ({1} mod).":
    "Profil « {0} » enregistré ({1} {1|mod|mods}).",
  "Profil kaydedilemedi: {0}": "Impossible d'enregistrer le profil : {0}",
  "\"{0}\" profili silindi.": "Profil « {0} » supprimé.",
  "Profil silindi.": "Profil supprimé.",
  "Profil silinemedi: {0}": "Impossible de supprimer le profil : {0}",
  "\"{0}\" yüklendi ({1} aktif, {2} kurulu değil).":
    "« {0} » chargé ({1} {1|actif|actifs}, {2} {2|non installé|non installés}).",
  "\"{0}\" profili yüklendi ({1} mod).":
    "Profil « {0} » chargé ({1} {1|mod|mods}).",
  "{0} içe aktarıldı ({1} aktif, {2} eksik mod).":
    "{0} importé ({1} {1|actif|actifs}, {2} {2|manquant|manquants}).",
  "{0} listesi içe aktarıldı ({1} aktif mod).":
    "Liste {0} importée ({1} {1|mod actif|mods actifs}).",
  "İçe aktarma hatası: {0}": "Erreur d'importation : {0}",
  "Save (.rws) mod listesi yüklendi ({0} aktif, {1} eksik mod).":
    "Liste de mods chargée depuis la sauvegarde (.rws) ({0} {0|actif|actifs}, {1} {1|manquant|manquants}).",
  "Save (.rws) mod listesi yüklendi ({0} aktif mod).":
    "Liste de mods chargée depuis la sauvegarde (.rws) ({0} {0|mod actif|mods actifs}).",
  "Save dosyası okunamadı: {0}":
    "Impossible de lire le fichier de sauvegarde : {0}",
  "Mod listesi XML olarak dışa aktarıldı ({0} mod).":
    "Liste de mods exportée en XML ({0} {0|mod|mods}).",
  "Dışa aktarma hatası: {0}": "Erreur d'exportation : {0}",
  "Mod listesi Markdown olarak panoya kopyalandı ({0} mod).":
    "Liste de mods copiée en Markdown ({0} {0|mod|mods}).",
  "Mod listesi metin olarak panoya kopyalandı ({0} mod).":
    "Liste de mods copiée en texte ({0} {0|mod|mods}).",
  "Kopyalama hatası: {0}": "Erreur de copie : {0}",
  "RimWorld başlatılıyor...": "Lancement de RimWorld...",
  "Oyun başlatılamadı: {0}": "Impossible de lancer le jeu : {0}",
  "Log analiz edilemedi: {0}": "Impossible d'analyser le journal : {0}",
  "Kayıt geçmişi yüklenemedi: {0}":
    "Impossible de charger l'historique d'enregistrement : {0}",
  "Geçmiş kaydı silindi.": "Entrée d'historique supprimée.",
  "Geçmiş kaydı silinemedi: {0}":
    "Impossible de supprimer l'entrée d'historique : {0}",
  "Özel sıralama kuralları yüklenemedi: {0}":
    "Impossible de charger les règles personnalisées : {0}",
  "Özel sıralama kuralı eklendi.": "Règle personnalisée ajoutée.",
  "Kural eklenemedi: {0}": "Impossible d'ajouter la règle : {0}",
  "Özel sıralama kuralı silindi.": "Règle personnalisée supprimée.",
  "Kural silinemedi: {0}": "Impossible de supprimer la règle : {0}",

  // Relative times
  "Hiç güncellenmedi": "Jamais mis à jour",
  "Az önce": "À l'instant",
  "{0} dk önce": "Il y a {0} min",
  "{0} sa önce": "Il y a {0} h",
  "{0} gün önce": "Il y a {0} {0|jour|jours}",
};
