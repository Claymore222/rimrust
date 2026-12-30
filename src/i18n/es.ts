import type { MessageKey } from ".";

/** Spanish texts, keyed by the Turkish text used in the code. See `formatMessage` for `{0}`. */
export const es: Record<MessageKey, string> = {
  // Shared
  "Kapat": "Cerrar",
  "İptal": "Cancelar",
  "İptal Et": "Cancelar",
  "Temizle": "Limpiar",
  "Yenile": "Actualizar",
  "Seç": "Examinar",
  "Kopyala": "Copiar",
  "Ekle": "Añadir",
  "Aç": "Abrir",
  "Hata": "Error",
  "Hazır": "Listo",
  "Kurulu": "Instalado",
  "Aktif": "Activo",
  "Pasif": "Inactivo",
  "Aktif Et": "Activar",
  "Pasif Yap": "Desactivar",
  "Tümü": "Todos",
  "Tümü ({0})": "Todos ({0})",
  "Hatalar ({0})": "Errores ({0})",
  "Uyarılar ({0})": "Advertencias ({0})",
  "Aramayı temizle": "Limpiar búsqueda",
  "{0} mod": "{0} {0|mod|mods}",
  "Açıklama": "Descripción",
  "Bağımlılıklar ({0})": "Dependencias ({0})",
  "Kaydediliyor...": "Guardando...",
  "Klasör açılamadı: {0}": "No se pudo abrir la carpeta: {0}",
  "Bağlantı açılamadı: {0}": "No se pudo abrir el enlace: {0}",
  "Panoya kopyalanamadı.": "No se pudo copiar al portapapeles.",
  "Önizleme görseli yok": "Sin imagen de vista previa",
  "{0} önizleme": "Vista previa de {0}",
  "Belirtilmemiş": "No especificado",

  // Status bar
  "Toplam": "Total",
  "Kaydedilmedi": "Sin guardar",
  "Taranıyor...": "Escaneando...",
  "Sıralanıyor...": "Ordenando...",
  "Bildirimi kapat": "Cerrar notificación",
  "Topluluk Sıralama Kurallarını yönetmek için tıklayın":
    "Haz clic para gestionar las reglas de ordenación de la comunidad",
  "Kurallar Kapalı": "Reglas desactivadas",
  "Kurallar: {0}": "Reglas: {0}",
  "Kural Yok": "Sin reglas",

  // Top bar
  "RimWorld Sürümü: {0}": "Versión de RimWorld: {0}",
  "Ana sekmeler": "Pestañas principales",
  "Mod Yöneticisi": "Gestor de mods",
  "Güncellemeler": "Actualizaciones",
  "İndirmeler": "Descargas",
  "Varsayılan Liste": "Lista predeterminada",
  "Hızlı profil seçici": "Selector rápido de perfiles",
  "Kayıtlı Profiller": "Perfiles guardados",
  "Henüz kayıtlı profil yok.": "Aún no hay perfiles guardados.",
  "Profilleri Yönet...": "Gestionar perfiles...",
  "Oyun veya Config klasörü eksik. Ayarlamak için tıklayın.":
    "Falta la carpeta del juego o de configuración. Haz clic para configurarla.",
  "Yol Ayarla": "Configurar rutas",
  "Geri Al (Ctrl+Z)": "Deshacer (Ctrl+Z)",
  "Geri Al": "Deshacer",
  "Yinele (Ctrl+Y)": "Rehacer (Ctrl+Y)",
  "Yinele": "Rehacer",
  "Doğrulama Sorunlarını Göster / Gizle":
    "Mostrar / ocultar problemas de validación",
  "{0|Sorun|Sorun}": "{0|Problema|Problemas}",
  "Sorun Yok": "Sin problemas",
  "RimRust v{0} indirilebilir — yüklemek için tıklayın":
    "RimRust v{0} está disponible — haz clic para instalar",
  "v{0} Hazır": "v{0} lista",
  "Ayarlar": "Ajustes",

  // Delete mod
  "Modu Sil": "Eliminar mod",
  "Modu Sil...": "Eliminar mod...",
  "Silinecek Klasör": "Carpeta a eliminar",
  "Bu mod Steam Workshop klasöründe ({0}). Steam aboneliğin devam ediyorsa Steam istemcisi modu tekrar indirebilir; kalıcı kaldırmak için Steam'den abonelikten çıkman gerekir.":
    "Este mod está en la carpeta de Steam Workshop ({0}). Si sigues suscrito, Steam podría volver a descargarlo. Para eliminarlo definitivamente, cancela tu suscripción en Steam.",
  "Bu modun klasörü ({0}) ve varsa SteamCMD önbelleği kalıcı olarak silinecek. Bu işlem geri alınamaz.":
    "La carpeta de este mod ({0}) y su caché de SteamCMD, si existe, se eliminarán de forma permanente. Esta acción no se puede deshacer.",
  "Workshop'ta Aç": "Abrir en Workshop",
  "Siliniyor...": "Eliminando...",
  "Yine de Klasörü Sil": "Eliminar carpeta de todos modos",
  "Kalıcı Olarak Sil": "Eliminar permanentemente",

  // Log analyzer
  "Player.log Hata Analizcisi": "Analizador de errores de Player.log",
  "Player.log yolu aranıyor...": "Buscando Player.log...",
  "Farklı Log Seç": "Elegir otro registro",
  "Log analizcisini kapat": "Cerrar analizador de registros",
  "{0} satır": "{0} {0|línea|líneas}",
  "Hata, stack trace veya mod ara...":
    "Buscar errores, trazas de pila o mods...",
  "Player.log analiz ediliyor...": "Analizando Player.log...",
  "Player.log dosyası bulunamadı": "No se encontró Player.log",
  "RimWorld henüz çalıştırılmamış olabilir veya yapılandırma yolu farklı bir klasörde olabilir. “Farklı Log Seç” ile manuel dosya seçebilirsiniz.":
    "Es posible que RimWorld aún no se haya iniciado o que su configuración esté en otra carpeta. Usa “Elegir otro registro” para seleccionar un archivo manualmente.",
  "Arama filtresiyle eşleşen log kaydı bulunamadı.":
    "Ninguna entrada del registro coincide con tu búsqueda.",
  "Bu kategoride hata veya uyarı bulunmadı.":
    "No se encontraron errores ni advertencias en esta categoría.",
  "Modu incele: {0}": "Ver mod: {0}",

  // Profiles
  "Mod Profilleri, İçe Aktarma & Kayıt Geçmişi":
    "Perfiles de mods, importación e historial de guardado",
  "Profilleri yönetin, RimPy XML veya RimWorld Save (.rws) içe aktarın ya da eski kayıtlara dönün.":
    "Gestiona perfiles, importa un XML de RimPy o una partida guardada de RimWorld (.rws), o vuelve a una lista anterior.",
  "Profilleri kapat": "Cerrar perfiles",
  "Profiller & İçe Aktar": "Perfiles e importación",
  "Kayıt Geçmişi (Diff)": "Historial de guardado (Diff)",
  "Yeni Profil Kaydet": "Guardar nuevo perfil",
  "Mevcut aktif liste:": "Lista activa actual:",
  "mod": "mods",
  "Profil adı (örn. Ortaçağ 1.6, Combat Extended)":
    "Nombre del perfil (ej. Medieval 1.6, Combat Extended)",
  "Açıklama (isteğe bağlı)": "Descripción (opcional)",
  "Mevcut Listeyi Profil Olarak Kaydet": "Guardar lista actual como perfil",
  "Kayıtlı Profiller ({0})": "Perfiles guardados ({0})",
  "Henüz kayıtlı profil yok. Yukarıdan mevcut mod listenizi profil olarak kaydedebilirsiniz.":
    "Aún no hay perfiles guardados. Puedes guardar tu lista actual de mods como perfil arriba.",
  "Seçili": "Seleccionado",
  "Güncellendi: {0}": "Actualizado: {0}",
  "Yükle": "Cargar",
  "Bu profili mevcut aktif mod listesiyle güncelle":
    "Actualizar este perfil con la lista activa de mods actual",
  "Üzerine Kaydet": "Sobrescribir",
  "Profili sil": "Eliminar perfil",
  "{0} profilini sil": "Eliminar el perfil {0}",
  "İçe & Dışa Aktarma (XML / Save .rws)":
    "Importar y exportar (XML / Partida .rws)",
  "RimPy / XML İçe Aktar": "Importar RimPy / XML",
  "Save (.rws) Dosyasından Çek": "Leer desde partida (.rws)",
  "XML Dışa Aktar": "Exportar XML",
  "Metin Kopyala": "Copiar como texto",
  "İçe aktarılan listede kurulu olmayan {0} mod bulundu":
    "{0} {0|mod|mods} de la lista importada no {0|está instalado|están instalados}",
  "Eksik Modları İndir ({0})": "Descargar mods faltantes ({0})",
  "Eksik mod özetini kapat": "Cerrar resumen de mods faltantes",
  "Workshop ID yok": "Sin ID de Workshop",
  "ModsConfig.xml Kayıt Geçmişi ({0})":
    "Historial de guardado de ModsConfig.xml ({0})",
  "Her kaydetmede otomatik anlık görüntü alınır. Mevcut listenle farkını inceleyip tek tıkla dönebilirsin.":
    "Se guarda una instantánea automática en cada guardado. Compárala con tu lista actual y vuelve atrás con un clic.",
  "Henüz kayıt geçmişi yok. Mod listeni kaydettiğinde (Ctrl+S) anlık görüntüler burada görünecek.":
    "Aún no hay historial de guardado. Las instantáneas aparecerán aquí cuando guardes tu lista de mods (Ctrl+S).",
  "+{0} eklenir": "+{0} añadidos",
  "-{0} çıkarılır": "-{0} quitados",
  "Mevcut liste ile aynı": "Igual que la lista actual",
  "Geçmiş liste yüklendi ({0} mod). Kaydetmek için Ctrl+S.":
    "Lista anterior cargada ({0} {0|mod|mods}). Pulsa Ctrl+S para guardarla.",
  "Bu Listeye Dön": "Volver a esta lista",
  "Bu geçmiş kaydını sil": "Eliminar esta entrada del historial",
  "Geçmiş kaydını sil": "Eliminar entrada del historial",
  "Bu anlık görüntü şu anki aktif mod listenle aynı modları içeriyor.":
    "Esta instantánea contiene los mismos mods que tu lista activa actual.",
  "Geri Dönünce Eklenecek ({0})": "Se añadirán ({0})",
  "Geri Dönünce Çıkarılacak ({0})": "Se quitarán ({0})",

  // Settings
  "RimWorld Oyun Klasörü": "Carpeta del juego RimWorld",
  "C:\\Program Files\\Epic Games\\RimWorld veya Steam\\...\\RimWorld":
    "C:\\Program Files\\Epic Games\\RimWorld o Steam\\...\\RimWorld",
  "Yerel Modlar Klasörü (Mods)": "Carpeta de mods locales (Mods)",
  "Oyun klasörünü seçtiğinizde otomatik doldurulur (<Oyun>/Mods)":
    "Se rellena automáticamente al elegir la carpeta del juego (<Juego>/Mods)",
  "Yapılandırma Klasörü (ModsConfig.xml)":
    "Carpeta de configuración (ModsConfig.xml)",
  "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config":
    "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config",
  "Steam Workshop Klasörü (294100) — İsteğe Bağlı (Steam)":
    "Carpeta de Steam Workshop (294100) — Opcional (Steam)",
  "Epic / GOG kullanıyorsanız boş bırakabilirsiniz":
    "Puedes dejar este campo vacío si usas Epic / GOG",
  "RimWorld klasör yolları otomatik algılandı.":
    "Se detectaron las carpetas de RimWorld.",
  "Klasör yolları algılanamadı.": "No se pudieron detectar las carpetas.",
  "Mods ve Config yolları otomatik dolduruldu.":
    "Se rellenaron automáticamente las carpetas de Mods y Config.",
  "Klasör seçilemedi: {0}": "No se pudo seleccionar la carpeta: {0}",
  "SteamCMD dosyası seçilemedi: {0}":
    "No se pudo seleccionar el archivo de SteamCMD: {0}",
  "Topluluk kuralları güncellendi ({0} kural).":
    "Reglas de la comunidad actualizadas ({0} {0|regla|reglas}).",
  "Kurallar güncellenemedi: {0}": "No se pudieron actualizar las reglas: {0}",
  "Ayarlar kaydedilemedi: {0}": "No se pudieron guardar los ajustes: {0}",
  "İsteğe Bağlı": "Opcional",
  "Ayarlanmadı": "Sin configurar",
  "Mevcut": "Encontrada",
  "Bulunamadı": "No encontrada",
  "Kontrol ediliyor...": "Comprobando...",
  "RimRust Ayarları": "Ajustes de RimRust",
  "Oyun klasörlerini, SteamCMD yolunu ve sıralama seçeneklerini yapılandırın.":
    "Configura las carpetas del juego, la ruta de SteamCMD y las opciones de ordenación.",
  "Ayarları kapat": "Cerrar ajustes",
  "Dil": "Idioma",
  "Arayüz Dili": "Idioma de la interfaz",
  "Seçtiğin anda uygulanır ve kaydedilir.":
    "Se aplica y guarda en cuanto lo seleccionas.",
  "Sistem Dili": "Idioma del sistema",
  "Klasör Yolları": "Carpetas",
  "Algılanıyor...": "Detectando...",
  "Otomatik Algıla": "Detección automática",
  "Sadece {0}'nü seçmen yeterli; Yerel Modlar ({1}) ve {2} klasörleri otomatik doldurulur. Epic Games / GOG kullanıyorsan Steam Workshop alanını boş bırakabilirsin.":
    "Solo tienes que seleccionar la {0}; las carpetas de mods locales ({1}) y {2} se rellenan automáticamente. Si usas Epic Games / GOG, puedes dejar vacío el campo de Steam Workshop.",
  "SteamCMD (İsteğe Bağlı)": "SteamCMD (Opcional)",
  "Otomatik bulunamadı": "No detectado",
  "Algılanan yol:": "Ruta detectada:",
  "Bilgisayarınızda zaten kurulu bir {0} varsa aşağıdan seçebilir veya Workshop panelinden tek tıkla kurabilirsiniz.":
    "Si ya tienes {0} instalado en tu equipo, selecciónalo abajo. También puedes instalarlo con un clic desde el panel de Workshop.",
  "Örn. C:\\steamcmd\\steamcmd.exe (boşsa otomatik algılanır)":
    "Ej. C:\\steamcmd\\steamcmd.exe (se detecta si está vacío)",
  "Özel yolu temizle": "Limpiar ruta personalizada",
  "Topluluk Sıralama Kuralları": "Reglas de ordenación de la comunidad",
  "Sıralamada Topluluk Kurallarını Kullan":
    "Usar reglas de la comunidad al ordenar",
  "Modların kendi About.xml kurallarına ek olarak RimSort/RimPy topluluk sıralama veritabanını uygular.":
    "Aplica la base de datos comunitaria de ordenación de RimSort/RimPy además de las reglas de About.xml de cada mod.",
  "{0} kural yüklü": "{0} {0|regla cargada|reglas cargadas}",
  "Yerel kural veritabanı henüz indirilmedi":
    "La base de datos de reglas aún no se ha descargado",
  "Son güncelleme: {0}": "Última actualización: {0}",
  "Güncelleniyor...": "Actualizando...",
  "Kuralları Güncelle": "Actualizar reglas",
  "Kendi özel yükleme sırası kurallarınızı ({0} / {1}) yönetin.":
    "Gestiona tus propias reglas de orden de carga ({0} / {1}).",
  "Özel Sıralama Kurallarını Yönet": "Gestionar reglas personalizadas",
  "Oyun Başlatma Ayarları": "Ajustes de inicio del juego",
  "Steam üzerinden başlat ({0})": "Iniciar a través de Steam ({0})",
  "Epic Games / GOG için kapalı bırakın; RimWorld yürütülebilir dosyası doğrudan başlatılır.":
    "Déjalo desactivado para Epic Games / GOG; el ejecutable de RimWorld se iniciará directamente.",
  "Başlatma Argümanları (boşlukla ayrılmış)":
    "Argumentos de inicio (separados por espacios)",
  "Uygulama Güncellemesi (RimRust v{0})":
    "Actualización de la aplicación (RimRust v{0})",
  "Güncel": "Actualizado",
  "v{0} mevcut": "v{0} disponible",
  "Denetleniyor...": "Comprobando...",
  "Yüklü sürüm:": "Versión instalada:",
  "Yeni sürüm hazır:": "Nueva versión disponible:",
  "Güncelleme Denetle": "Buscar actualizaciones",
  "Kuruluyor ve yeniden başlatılıyor...": "Instalando y reiniciando...",
  "Güncelleme indiriliyor...": "Descargando la actualización...",
  "Yeniden Başlatılıyor...": "Reiniciando...",
  "İndiriliyor...": "Descargando...",
  "İndir ve Yeniden Başlat": "Descargar y reiniciar",
  "Güncelleme sırasında ayarların, profillerin, kayıt geçmişin ve mod yedeklerin eksiksiz korunur.":
    "Tus ajustes, perfiles, historial de guardado y copias de seguridad de mods se conservan intactos al actualizar.",
  "Kaydet ve Yeniden Tara": "Guardar y volver a escanear",

  // Tools
  "Config dosyaları taranamadı: {0}":
    "No se pudieron escanear los archivos de configuración: {0}",
  "todds başarıyla kuruldu.": "todds se instaló correctamente.",
  "todds kurulamadı: {0}": "No se pudo instalar todds: {0}",
  "todds başlatılamadı: {0}": "No se pudo iniciar todds: {0}",
  "DDS temizleme başlatılamadı: {0}": "No se pudo iniciar la limpieza de DDS: {0}",
  "todds işlemi iptal edildi.": "La tarea de todds fue cancelada.",
  "İptal edilemedi: {0}": "No se pudo cancelar: {0}",
  "{0} config dosyası silindi.":
    "Se {0|eliminó|eliminaron} {0} {0|archivo|archivos} de configuración.",
  "Config dosyaları silinemedi: {0}":
    "No se pudieron eliminar los archivos de configuración: {0}",
  "Dosya açılamadı: {0}": "No se pudo abrir el archivo: {0}",
  "RimRust Bakım & Performans Araçları":
    "Herramientas de mantenimiento y rendimiento de RimRust",
  "DDS doku optimizasyonu ile açılışı hızlandırın veya artık mod ayar dosyalarını temizleyin.":
    "Acelera el inicio optimizando texturas a DDS o limpia archivos de configuración sobrantes de mods.",
  "Araçları kapat": "Cerrar herramientas",
  "DDS Doku Optimizasyonu (todds)": "Optimización de texturas DDS (todds)",
  "Artık Config Temizleyici (Mod_*.xml)":
    "Limpiador de configuraciones sobrantes (Mod_*.xml)",
  "RimWorld her açılışta PNG mod dokularını CPU'da sıkıştırır. {0} ile dokuları bir kez {1} formatına çevirerek ({2} modu ile birlikte) oyun açılışını %50–70 hızlandırabilirsin.":
    "RimWorld comprime las texturas PNG de los mods en la CPU cada vez que se inicia. Conviértelas una vez a formato {1} con {0} (junto con el mod {2}) para acelerar la carga del juego un 50–70 %.",
  "todds Durumu": "Estado de todds",
  "todds Hazır": "todds listo",
  "todds Kurulu Değil": "todds no instalado",
  "Kuruluyor...": "Instalando...",
  "todds Kur": "Instalar todds",
  "Kapsam": "Alcance",
  "Aktif Modlar": "Mods activos",
  "Tüm Modlar": "Todos los mods",
  "Kalite Profili": "Perfil de calidad",
  "Yüksek (BC7)": "Alta (BC7)",
  "Dengeli (BC3)": "Equilibrada (BC3)",
  "Hızlı (BC1)": "Rápida (BC1)",
  "DDS'ye Dönüştür": "Convertir a DDS",
  "DDS Dosyalarını Temizle (Geri Al)": "Eliminar archivos DDS (Deshacer)",
  "Canlı Çıktı": "Salida en vivo",
  "Çalışıyor...": "Ejecutando...",
  "Tamamlandı": "Completado",
  "todds çıktısı işlem başlatıldığında burada canlı olarak görünecek...":
    "La salida de todds aparecerá aquí en vivo cuando comience el proceso...",
  "Toplam:": "Total:",
  "Yetim (Kurulu Değil):": "Huérfanos (No instalados):",
  "Yetim (Kurulu Değil)": "Huérfano (No instalado)",
  "Tüm Yetimleri Seç ({0})": "Seleccionar todos los huérfanos ({0})",
  "Seçimi Temizle": "Limpiar selección",
  "Emin misin? ({0} sil)": "¿Seguro? (Eliminar {0})",
  "Seçilenleri Sil ({0})": "Eliminar seleccionados ({0})",
  "Yetimler ({0})": "Huérfanos ({0})",
  "Eşleşenler ({0})": "Coincidentes ({0})",
  "Dosya veya mod adı ara...": "Buscar por archivo o nombre de mod...",
  "Config klasörü taranıyor...": "Escaneando carpeta de configuración...",
  "Artık (yetim) mod config dosyası bulunmadı.":
    "No se encontraron archivos de configuración huérfanos.",
  "Bu filtreyle eşleşen Mod_*.xml dosyası yok.":
    "Ningún archivo Mod_*.xml coincide con este filtro.",
  "Klasörde göster: {0}": "Mostrar en carpeta: {0}",
  "{0} dosyasını klasörde göster": "Mostrar {0} en su carpeta",

  // User rules
  "Şundan Sonra Yükle (loadAfter)": "Cargar después de (loadAfter)",
  "Sonra Yükle": "Cargar después",
  "Şundan Önce Yükle (loadBefore)": "Cargar antes de (loadBefore)",
  "Önce Yükle": "Cargar antes",
  "En Üste Sabitle (loadTop)": "Fijar arriba (loadTop)",
  "En Üstte": "Arriba",
  "En Alta Sabitle (loadBottom)": "Fijar abajo (loadBottom)",
  "En Altta": "Abajo",
  "Özel Sıralama Kuralları": "Reglas de ordenación personalizadas",
  "Otomatik sıralamada her zaman uygulanacak kişisel yükleme kuralları tanımlayın.":
    "Define tus propias reglas de carga, aplicadas en cada ordenación automática.",
  "Yeni Kural Ekle": "Añadir nueva regla",
  "Kaynak Mod": "Mod",
  "Mod seçin...": "Elige un mod...",
  "Kural Türü": "Tipo de regla",
  "Hedef Mod": "Mod de destino",
  "Hedef mod seçin...": "Elige un mod de destino...",
  "Not (isteğe bağlı — örn. yama çakışması nedeniyle)":
    "Nota (opcional — ej. por conflicto de parche)",
  "Kural Ekle": "Añadir regla",
  "Kayıtlı Kurallar ({0})": "Reglas guardadas ({0})",
  "Henüz özel sıralama kuralı tanımlanmadı. Yukarıdan veya herhangi bir moda sağ tıklayıp “Özel Sıralama Kuralı...” seçerek ekleyebilirsiniz.":
    "Aún no hay reglas personalizadas. Añade una arriba o haz clic derecho en cualquier mod y elige “Regla de ordenación personalizada...”.",
  "Kuralı sil": "Eliminar regla",

  // Action sidebar
  "Liste": "Lista",
  "ModsConfig.xml dosyasına kaydet (Ctrl+S)":
    "Guardar en ModsConfig.xml (Ctrl+S)",
  "Kaydediliyor": "Guardando",
  "Kaydet": "Guardar",
  "Bağımlılıklar + Topluluk Kuralları ile otomatik sırala":
    "Ordenar por dependencias + reglas de la comunidad",
  "Sadece mod About.xml kuralları ile otomatik sırala":
    "Ordenar solo con las reglas About.xml de los mods",
  "Sırala": "Ordenar",
  "Mod klasörlerini yeniden tara": "Volver a escanear carpetas de mods",
  "Son kaydedilen ModsConfig.xml durumuna geri dön":
    "Volver al último ModsConfig.xml guardado",
  "Geri Yükle": "Restaurar",
  "Yalnızca Core ve resmi DLC'leri aktif bırak":
    "Dejar activos solo Core y los DLC oficiales",
  "Araçlar": "Herramientas",
  "Mod Profilleri ve RimPy XML İçe/Dışa Aktarma":
    "Perfiles de mods e importación/exportación RimPy XML",
  "Profiller": "Perfiles",
  "Log İncele": "Ver registro",
  "DDS Doku Optimizasyonu (todds) ve Artık Config Temizleyici":
    "Optimización de texturas DDS (todds) y limpiador de configuraciones",
  "RimWorld'ü başlat": "Iniciar RimWorld",
  "Başlatılıyor...": "Iniciando...",
  "Oyunu Başlat": "Iniciar juego",

  // Issues drawer
  "Kurulu Değil": "No instalado",
  "Eksik Bağımlılık": "Dependencia faltante",
  "Uyumsuz Mod": "Mod incompatible",
  "Sürüm Uyumsuz": "Versión incompatible",
  "Sıralama Hatası": "Orden de carga incorrecto",
  "Çift PackageId": "packageId duplicado",
  "Bağımlılık Döngüsü": "Ciclo de dependencias",
  "Doğrulama sorunları paneli": "Panel de problemas de validación",
  "Doğrulama & Sıralama Sorunları":
    "Problemas de validación y orden de carga",
  "Kurulu olmayan modları aktif listeden çıkar":
    "Quitar de la lista activa los mods no instalados",
  "Kurulu Olmayanları Çıkar ({0})": "Quitar no instalados ({0})",
  "Tüm Eksikleri İndir ({0})": "Descargar todos los faltantes ({0})",
  "Sorunlar panelini kapat": "Cerrar panel de problemas",
  "Aktif mod listesinde bu kategoride sorun bulunmadı.":
    "No se encontraron problemas de este tipo en la lista activa de mods.",
  "SteamCMD ile indir (#{0})": "Descargar con SteamCMD (#{0})",
  "İndir (SteamCMD)": "Descargar (SteamCMD)",
  "Sıralama Uyarısı": "Advertencia de ordenación",

  // Context menu
  "Kopyalandı: {0}": "Copiado: {0}",
  "{0} işlemleri": "Acciones para {0}",
  "Mod Klasörünü Aç": "Abrir carpeta del mod",
  "Steam Workshop'ta Aç": "Abrir en Steam Workshop",
  "packageId Kopyala": "Copiar packageId",
  "Workshop'ta TR Çeviri Ara": "Buscar traducción al turco en Workshop",
  "Özel Sıralama Kuralı...": "Regla de ordenación personalizada...",
  "Mod Ayar Dosyaları (Config)": "Archivos de configuración del mod",
  "Renk Etiketi Ata": "Asignar etiqueta de color",
  "Renk etiketini temizle": "Quitar etiqueta de color",
  "Altın (Çekirdek)": "Dorado (Núcleo)",
  "Zümrüt (İçerik)": "Esmeralda (Contenido)",
  "Mavi (Arayüz / QoL)": "Azul (Interfaz / QoL)",
  "Mor (Kütüphane)": "Morado (Biblioteca)",
  "Kırmızı (Dikkat)": "Rojo (Atención)",
  "Turuncu (Test)": "Naranja (Pruebas)",

  // Mod details and rows
  "Mod seçilmedi": "Ningún mod seleccionado",
  "Detaylarını, bağımlılıklarını ve önizlemesini görmek için listeden bir mod seçin.":
    "Selecciona un mod de la lista para ver sus detalles, dependencias y vista previa.",
  "Eksik": "Faltante",
  "Renk etiketi": "Etiqueta de color",
  "Geliştirici:": "Autor:",
  "Bilinmiyor": "Desconocido",
  "Mod klasörünü aç": "Abrir carpeta del mod",
  "Steam Workshop sayfasını aç": "Abrir página de Steam Workshop",
  "Steam Workshop'ta bu mod için Türkçe çeviri ara":
    "Buscar una traducción al turco de este mod en Steam Workshop",
  "Kopyalamak için tıklayın": "Haz clic para copiar",
  "Sürümler": "Versiones",
  "RimWorld v{0} sürümü listelenmiyor.": "RimWorld v{0} no figura en la lista.",
  "Uyarılar & Sorunlar": "Advertencias y problemas",
  "İndirme sayfasını aç": "Abrir página de descarga",
  "Uyumsuz Modlar ({0})": "Mods incompatibles ({0})",
  "Bu mod için açıklama bulunmuyor.": "Este mod no tiene descripción.",
  "Bu mod aktif listende ama kurulu değil. Kurunca aynı sırada yerini alır. Artık istemiyorsan Pasif Yap ile listeden çıkarabilirsin.":
    "Este mod está en tu lista activa, pero no está instalado. Cuando lo instales, ocupará esta misma posición. Si ya no lo quieres, quítalo con Desactivar.",
  "Sürüm uyumsuz (Desteklenen: {0})": "Versión incompatible (compatibles: {0})",
  "About.xml uyarısı: {0}": "Advertencia de About.xml: {0}",

  // Mod lists
  "Kaynak filtresi": "Filtro de origen",
  "Resmi": "Oficial",
  "Yerel": "Local",
  "Sürüm uyumluluğu filtresi": "Filtro de compatibilidad de versión",
  "Tüm Sürümler": "Todas las versiones",
  "Uyumlu": "Compatible",
  "Uyumsuz": "Incompatible",
  "Renk filtresi: {0}": "Filtro de color: {0}",
  "Pasif Modlar": "Mods inactivos",
  "Buraya bırak → Pasif Yap": "Suelta aquí → Desactivar",
  "Buraya bırak → Aktif Et": "Suelta aquí → Activar",
  "Pasif modlarda ara... (Ctrl+F)": "Buscar mods inactivos... (Ctrl+F)",
  "Pasif modlar listesi": "Lista de mods inactivos",
  "Gösterilecek pasif mod yok.": "No hay mods inactivos que mostrar.",
  "Seçili modları aktif et ({0})": "Activar mods seleccionados ({0})",
  "Seçili modları aktif et": "Activar mods seleccionados",
  "Seçili modları pasif yap ({0})": "Desactivar mods seleccionados ({0})",
  "Seçili modları pasif yap": "Desactivar mods seleccionados",
  "Aktif modu yukarı taşı": "Subir mod activo",
  "Aktif modu aşağı taşı": "Bajar mod activo",
  "Aktif modlarda ara...": "Buscar mods activos...",
  "Aktif modlar listesi": "Lista de mods activos",
  "Aktif mod yok. Çift tıklayarak veya sürükleyerek ekleyin.":
    "No hay mods activos. Haz doble clic o arrastra mods para añadirlos.",
  "Filtreyle eşleşen aktif mod bulunamadı.":
    "Ningún mod activo coincide con el filtro.",

  // Downloads
  "Sırada": "En cola",
  "İndiriliyor": "Descargando",
  "Kuruluyor": "Instalando",
  "İptal Edildi": "Cancelado",
  "İndirme Kuyruğu": "Cola de descargas",
  "{0} aktif / {1}": "{0} {0|activo|activos} / {1}",
  "Tamamlananları Temizle": "Limpiar completados",
  "SteamCMD Konsolu": "Consola de SteamCMD",
  "({0} satır)": "({0} {0|línea|líneas})",
  "SteamCMD çıktısı burada canlı olarak görüntülenecek...":
    "La salida de SteamCMD aparecerá aquí en vivo...",
  "{0} konsol satırı panoya kopyalandı.":
    "Se {0|copió|copiaron} {0} {0|línea|líneas} de la consola al portapapeles.",
  "Konsol çıktısı panoya kopyalanamadı.":
    "No se pudo copiar la salida de la consola al portapapeles.",
  "İndirmeler & SteamCMD Konsolu": "Descargas y consola de SteamCMD",
  "Geçen süre": "Tiempo transcurrido",
  "tamamlandı": "completado",
  "indiriliyor": "descargando",
  "sırada": "en cola",
  "hata": "fallido",
  "Şu an kuruluyor:": "Instalando ahora:",
  "Şu an indiriliyor:": "Descargando ahora:",
  "SteamCMD hazırlanıyor...": "Preparando SteamCMD...",
  "İndirme kuyruğu tamamlandı.": "La cola de descargas ha terminado.",
  "Aktif & Sırada ({0})": "Activos y en cola ({0})",
  "Tamamlandı ({0})": "Completados ({0})",
  "Hatalı ({0})": "Fallidos ({0})",
  "Kuyrukta ara...": "Buscar en la cola...",
  "Aktif indirme yok": "No hay descargas activas",
  "Steam Workshop veya Güncellemeler sekmesinden mod veya koleksiyon ekleyerek indirmeleri burada canlı takip edebilirsin.":
    "Añade mods o colecciones desde Steam Workshop o Actualizaciones para seguir las descargas aquí en vivo.",
  "Steam Workshop'a Git": "Ir a Steam Workshop",
  "Güncellemeleri Gör": "Ver actualizaciones",
  "Bu filtreyle eşleşen indirme kaydı yok.":
    "Ninguna descarga coincide con este filtro.",
  "Yeni satır geldiğinde otomatik aşağı kaydır":
    "Desplazar automáticamente al llegar nuevas líneas",
  "Oto-Kaydır": "Autodesplazar",
  "Konsol çıktısını panoya kopyala":
    "Copiar la salida de la consola al portapapeles",
  "Konsolu temizle": "Limpiar consola",
  "SteamCMD çıktısı indirme başladığında burada canlı olarak görüntülenecek...":
    "La salida de SteamCMD aparecerá aquí cuando comience una descarga...",

  // Updates
  "Mevcut Sürüm": "Versión actual",
  "Mod Güncellemeleri": "Actualizaciones de mods",
  "güncelleme mevcut": "actualizaciones disponibles",
  "uyumlu": "compatibles",
  "riskli / sürüm uyuşmuyor": "arriesgados / versión incompatible",
  "geri alınabilir yedek": "copias de seguridad disponibles",
  "Güncellemeleri Denetle": "Buscar actualizaciones",
  "Yalnızca {0} uyumlu olarak işaretlenmiş modları güvenle günceller":
    "Actualiza de forma segura solo los mods marcados como compatibles con {0}",
  "Uyumluları Güncelle ({0})": "Actualizar compatibles ({0})",
  "Dikkat: Mevcut RimWorld sürüm etiketi olmayan veya belirsiz modları da günceller.":
    "Atención: también actualiza mods cuya etiqueta para la versión actual de RimWorld falta o es incierta.",
  "Tümünü Güncelle ({0})": "Actualizar todos ({0})",
  "Güncelleme Olanlar ({0})": "Con actualización ({0})",
  "{0} Uyumlu ({1})": "Compatibles con {0} ({1})",
  "Riskli / Uyumsuz ({0})": "Arriesgados / Incompatibles ({0})",
  "Yedeği Olanlar / Geri Al ({0})": "Con copia / Restaurar ({0})",
  "Mod adı, packageId veya ID ara...": "Buscar nombre, packageId o ID...",
  "{0} indirme işlemi tamamlandı.":
    "{0} {0|descarga completada|descargas completadas}.",
  "({0} aktif / {1} toplam)": "({0} {0|activo|activos} / {1} en total)",
  "İndirmeler & Konsolu Gör": "Ver descargas y consola",
  "Güncellemeleri kontrol etmeye hazır": "Listo para buscar actualizaciones",
  "SteamCMD ile indirilen modlarınızın güncel olup olmadığını ve {0} sürümüyle uyumluluğunu tek tıkla denetleyin.":
    "Comprueba con un clic si los mods descargados con SteamCMD están al día y son compatibles con {0}.",
  "Tüm takip edilen modlar güncel!":
    "¡Todos los mods supervisados están actualizados!",
  "Bu filtreyle eşleşen mod bulunamadı.":
    "Ningún mod coincide con este filtro.",
  "Tüm takip edilen modları göster ({0})":
    "Mostrar todos los mods supervisados ({0})",
  "Steam Workshop sekmesinde aç": "Abrir en la pestaña de Steam Workshop",
  "Yerel:": "Local:",
  "Etiket yok": "Sin etiquetas",
  "Yerel: {0}": "Local: {0}",
  "Yedek: {0}": "Copia: {0}",
  "{0} Uyumlu": "Compatible con {0}",
  "{0} Etiketi Yok (Riskli)": "Sin etiqueta {0} (Arriesgado)",
  "Sürüm Etiketi Belirsiz": "Etiqueta de versión incierta",
  "Sırada...": "En cola...",
  "Güncelle": "Actualizar",
  "Yine de Güncelle": "Actualizar de todos modos",
  "Güncelleme öncesi yedeği geri yükle":
    "Restaurar la copia de seguridad anterior a la actualización",
  "Geri Yükleniyor...": "Restaurando...",
  "Eski Sürüme Dön": "Restaurar versión anterior",
  "Her güncellemeden önce mevcut mod klasörünün otomatik yedeği alınır; bir güncelleme kaydını bozarsa “Eski Sürüme Dön” ile tek tıkla geri yükleyebilirsin.":
    "Antes de cada actualización se hace una copia automática de la carpeta del mod. Si una actualización rompe tu partida, vuelve atrás con un clic usando “Restaurar versión anterior”.",

  // Workshop catalog
  "{0}B": "{0}K",
  "Workshop ID kopyalandı: #{0}": "ID de Workshop copiado: #{0}",
  "Limitsiz RimWorld Mod Kataloğu (45.000+ Mod)":
    "Catálogo ilimitado de mods de RimWorld (+45.000 mods)",
  "Steam'e giriş yapmadan ve 429 hız sınırına takılmadan tüm RimWorld Workshop modlarını milisaniyeler içinde ara ve SteamCMD ile tek tıkla indir. (~6 MB tek seferlik önbellek indirilir.)":
    "Busca todos los mods de Steam Workshop de RimWorld en milisegundos, sin iniciar sesión en Steam ni topar con el límite 429, y descárgalos con un clic mediante SteamCMD. (Descarga una caché única de ~6 MB.)",
  "Katalog İndiriliyor...": "Descargando catálogo...",
  "Kataloğu İndir ve Başlat": "Descargar catálogo e iniciar",
  "Veya Web Tarayıcı Moduna Geç": "O cambiar al modo navegador web",
  "45.000+ modda anında ara... (ad, yapımcı, packageId, Turkish)":
    "Buscar en más de 45.000 mods... (nombre, autor, packageId)",
  "Sürüm filtresi": "Filtro de versión",
  "Kategori filtresi": "Filtro de categoría",
  "Çeviri": "Traducción",
  "Senaryo": "Escenario",
  "Aranıyor...": "Buscando...",
  "{0} sonuç": "{0} {0|resultado|resultados}",
  "Kataloğu Güncelle ({0} mod • Son güncelleme: {1})":
    "Actualizar catálogo ({0} mods • Última actualización: {1})",
  "Kataloğu Güncelle": "Actualizar catálogo",
  "Sonuç bulunamadı": "Sin resultados",
  "Farklı bir anahtar kelime deneyin veya sürüm/kategori filtresini “Tümü” yapın.":
    "Prueba con otra palabra clave o cambia el filtro de versión/categoría a “Todos”.",
  "{0} Workshop bağımlılığı": "{0} {0|dependencia|dependencias} de Workshop",
  "{0} — Yeniden İndir": "{0} — Volver a descargar",
  "{0} — Kuyruğa Ekle": "{0} — Añadir a la cola",
  "{0} indir": "Descargar {0}",
  "Daha Fazla Yükle ({0} / {1})": "Cargar más ({0} / {1})",
  "Önizleme için mod seç": "Selecciona un mod para previsualizar",
  "Soldaki listeden herhangi bir moda tıklayarak kapak görselini, bağımlılıklarını ve açıklamasını anında görüntüle.":
    "Haz clic en cualquier mod de la lista izquierda para ver al instante su portada, dependencias y descripción.",
  "Detaylar yükleniyor...": "Cargando detalles...",
  "Yapımcı: {0}": "Autor: {0}",
  "Workshop ID kopyala": "Copiar ID de Workshop",
  "Yeniden İndir": "Volver a descargar",
  "Kuyruğa Ekle": "Añadir a la cola",
  "+ {0} Bağımlılıkla Ekle": "+ Añadir con {0} {0|dependencia|dependencias}",
  "Yorumlar ve tartışmalar için Web Tarayıcı modunda aç":
    "Abrir en modo navegador web para ver comentarios y discusiones",
  "Web'de Aç": "Abrir en la web",
  "{0} abone": "{0} suscriptores",
  "Sürümler:": "Versiones:",
  "DLC Kurulu": "DLC instalado",
  "Resmi DLC": "DLC oficial",
  "İndir": "Descargar",
  "Açıklama yükleniyor...": "Cargando descripción...",
  "Bu mod için Steam Workshop açıklaması bulunamadı.":
    "No se encontró ninguna descripción de Steam Workshop para este mod.",

  // Workshop browser
  "Pencere kapatıldığında Steam Workshop görünümü devam edecek.":
    "La vista de Steam Workshop volverá al cerrar esta ventana.",
  "Steam Workshop yükleniyor...": "Cargando Steam Workshop...",
  "İndiriliyor:": "Descargando:",
  "Workshop görünüm modu": "Modo de vista de Workshop",
  "Katalog (Limitsiz)": "Catálogo (Ilimitado)",
  "Web Tarayıcı": "Navegador web",
  "Geri": "Atrás",
  "Workshop tarayıcısında geri git": "Ir atrás en el navegador de Workshop",
  "İleri": "Adelante",
  "Workshop tarayıcısında ileri git":
    "Ir adelante en el navegador de Workshop",
  "Sayfayı Yenile": "Recargar página",
  "Workshop sayfasını yenile": "Recargar la página de Workshop",
  "RimWorld Workshop Ana Sayfa": "Inicio de RimWorld Workshop",
  "RimWorld Workshop ana sayfasına dön":
    "Volver a la página principal de RimWorld Workshop",
  "SteamCMD kurulu": "SteamCMD está instalado",
  "SteamCMD Hazır": "SteamCMD listo",
  "SteamCMD'yi indir ve otomatik kur":
    "Descargar e instalar SteamCMD automáticamente",
  "SteamCMD Kur": "Instalar SteamCMD",
  "Workshop URL, Mod ID veya Koleksiyon ID yapıştırıp Enter'a basın...":
    "Pega una URL de Workshop, ID de mod o ID de colección y pulsa Enter...",
  "Koleksiyon": "Colección",
  "Workshop Öğesi #{0}": "Artículo de Workshop #{0}",
  "Steam 429 alsa bile zengin API önizlemesini katalogda aç":
    "Abrir la vista previa completa en el catálogo aunque Steam devuelva error 429",
  "Detay / Katalogda Gör": "Detalles / Ver en catálogo",
  "Tüm Koleksiyonu Ekle": "Añadir toda la colección",

  // File dialogs
  "Beklenmeyen bir hata oluştu.": "Ocurrió un error inesperado.",
  "RimPy / RimSort / ModsConfig XML Seç":
    "Elegir un XML de RimPy / RimSort / ModsConfig",
  "XML Mod Listesi": "Lista de mods XML",
  "Mod Listesini XML Olarak Kaydet": "Guardar lista de mods como XML",
  "Player.log Dosyası Seç": "Elegir archivo Player.log",
  "Log Dosyaları": "Archivos de registro",
  "Mevcut SteamCMD Çalıştırılabilir Dosyasını Seç":
    "Elegir ejecutable existente de SteamCMD",
  "RimWorld Save (.rws) Seç": "Elegir partida de RimWorld (.rws)",
  "İndirilebilir yeni bir güncelleme bulunamadı.":
    "No hay ninguna actualización nueva disponible para descargar.",

  // App update
  "Yeni RimRust sürümü mevcut: v{0}":
    "Hay una nueva versión de RimRust disponible: v{0}",
  "RimRust güncel (v{0}).": "RimRust está actualizado (v{0}).",
  "Güncelleme denetlenemedi: {0}":
    "No se pudieron buscar actualizaciones: {0}",
  "Güncelleme kurulamadı: {0}": "No se pudo instalar la actualización: {0}",

  // Download messages
  "RimWorld Mod Kataloğu indiriliyor (~6 MB)...":
    "Descargando el catálogo de mods de RimWorld (~6 MB)...",
  "Katalog hazır ({0} mod).": "Catálogo listo ({0} mods).",
  "Katalog güncellenemedi: {0}": "No se pudo actualizar el catálogo: {0}",
  "Workshop indirme işlemi tamamlandı. Mod listesi yenileniyor...":
    "Descargas de Workshop finalizadas. Actualizando la lista de mods...",
  "SteamCMD indiriliyor ve kuruluyor...":
    "Descargando e instalando SteamCMD...",
  "SteamCMD başarıyla kuruldu.": "SteamCMD se instaló correctamente.",
  "SteamCMD kurulumu başarısız: {0}": "No se pudo instalar SteamCMD: {0}",
  "Koleksiyonda indirilebilir öğe bulunamadı.":
    "La colección no contiene elementos descargables.",
  "{0}: {1} mod kuyruğa ekleniyor...":
    "{0}: añadiendo {1} {1|mod|mods} a la cola...",
  "Koleksiyon #{0}": "Colección #{0}",
  "Koleksiyon çözümlenemedi: {0}": "No se pudo leer la colección: {0}",
  "Workshop öğesi çözümlenemedi: {0}":
    "No se pudo leer el artículo de Workshop: {0}",
  "Sırada bekleniyor...": "Esperando en la cola...",
  "İndirme başlatılamadı: {0}": "No se pudo iniciar la descarga: {0}",
  "Kullanıcı tarafından iptal edildi.": "Cancelado por el usuario.",
  "İndirme kuyruğu iptal edildi.": "La cola de descargas fue cancelada.",
  "{0} mod için güncelleme mevcut.":
    "{0} {0|mod tiene|mods tienen} una actualización disponible.",
  "Tüm takip edilen modlar güncel.":
    "Todos los mods supervisados están actualizados.",
  "Güncelleme kontrolü başarısız: {0}":
    "No se pudieron comprobar las actualizaciones: {0}",
  "\"{0}\" eski sürümüne geri yüklendi.":
    "\"{0}\" se restauró a su versión anterior.",
  "Mod #{0} eski sürümüne geri yüklendi.":
    "El mod #{0} se restauró a su versión anterior.",
  "Geri yükleme başarısız: {0}": "No se pudo restaurar: {0}",

  // Mod list messages
  "Resmi oyun paketleri (Core / DLC) silinemez.":
    "Los paquetes oficiales del juego (Core / DLC) no se pueden eliminar.",
  "\"{0}\" silindi. Aktif listeden kaldırıldı (ModsConfig.xml için Ctrl+S).":
    "\"{0}\" se eliminó y se quitó de la lista activa (Ctrl+S para guardar ModsConfig.xml).",
  "\"{0}\" silindi.": "\"{0}\" se eliminó.",
  "Mod silinemedi: {0}": "No se pudo eliminar el mod: {0}",
  "{0} mod tarandı ({1} aktif).":
    "{0} {0|mod encontrado|mods encontrados} ({1} {1|activo|activos}).",
  "{0} aktif mod kurulu değil.":
    "{0} {0|mod activo no está instalado|mods activos no están instalados}.",
  "Kaydedilmemiş değişikliklerin korundu.":
    "Se conservaron tus cambios sin guardar.",
  "Tarama hatası: {0}": "Error al escanear: {0}",
  "Zaten son kaydedilen mod listesi yüklü.":
    "Ya está cargada la última lista de mods guardada.",
  "Son kaydedilen sıralama geri yüklendi.":
    "Se restauró la última lista guardada.",
  "Liste zaten yalnızca Core & resmi DLC'lerden oluşuyor.":
    "La lista ya contiene solo Core y los DLC oficiales.",
  "Aktif liste temizlendi ({0} resmi paket bırakıldı).":
    "Lista activa vaciada (se {0|mantuvo|mantuvieron} {0} {0|paquete oficial|paquetes oficiales}).",
  "Aktif mod listesi temizlendi.": "Lista activa de mods vaciada.",
  "Sıralanacak yeterli aktif mod yok.":
    "No hay suficientes mods activos para ordenar.",
  "Sıralama tamamlandı ({0} uyarı var).":
    "Ordenación completada ({0} {0|advertencia|advertencias}).",
  "Mod sırası otomatik olarak düzenlendi.":
    "El orden de los mods se ajustó automáticamente.",
  "Mod sırası zaten optimal durumda.":
    "El orden de los mods ya es óptimo.",
  "Sıralama hatası: {0}": "Error al ordenar: {0}",
  "ModsConfig.xml kaydedildi ({0} aktif mod).":
    "ModsConfig.xml guardado ({0} {0|mod activo|mods activos}).",
  "ModsConfig.xml kaydedildi (Uyarı: Core aktif değil).":
    "ModsConfig.xml guardado (advertencia: Core no está activo).",
  "Kaydetme hatası: {0}": "No se pudo guardar: {0}",
  "Mod kurulu değil: {0}": "El mod no está instalado: {0}",
  "{0} zaten aktif.": "{0} ya está activo.",
  "{0} aktif edildi.": "{0} se activó.",

  // Profile messages
  "Profiller yüklenemedi: {0}": "No se pudieron cargar los perfiles: {0}",
  "\"{0}\" profili güncellendi ({1} mod).":
    "Perfil \"{0}\" actualizado ({1} {1|mod|mods}).",
  "\"{0}\" profili kaydedildi ({1} mod).":
    "Perfil \"{0}\" guardado ({1} {1|mod|mods}).",
  "Profil kaydedilemedi: {0}": "No se pudo guardar el perfil: {0}",
  "\"{0}\" profili silindi.": "Perfil \"{0}\" eliminado.",
  "Profil silindi.": "Perfil eliminado.",
  "Profil silinemedi: {0}": "No se pudo eliminar el perfil: {0}",
  "\"{0}\" yüklendi ({1} aktif, {2} kurulu değil).":
    "\"{0}\" cargado ({1} {1|activo|activos}, {2} sin instalar).",
  "\"{0}\" profili yüklendi ({1} mod).":
    "Perfil \"{0}\" cargado ({1} {1|mod|mods}).",
  "{0} içe aktarıldı ({1} aktif, {2} eksik mod).":
    "{0} importado ({1} {1|activo|activos}, {2} {2|faltante|faltantes}).",
  "{0} listesi içe aktarıldı ({1} aktif mod).":
    "Lista {0} importada ({1} {1|mod activo|mods activos}).",
  "İçe aktarma hatası: {0}": "Error al importar: {0}",
  "Save (.rws) mod listesi yüklendi ({0} aktif, {1} eksik mod).":
    "Lista de mods cargada desde la partida (.rws) ({0} {0|activo|activos}, {1} {1|faltante|faltantes}).",
  "Save (.rws) mod listesi yüklendi ({0} aktif mod).":
    "Lista de mods cargada desde la partida (.rws) ({0} {0|mod activo|mods activos}).",
  "Save dosyası okunamadı: {0}": "No se pudo leer el archivo de partida: {0}",
  "Mod listesi XML olarak dışa aktarıldı ({0} mod).":
    "Lista de mods exportada como XML ({0} {0|mod|mods}).",
  "Dışa aktarma hatası: {0}": "Error al exportar: {0}",
  "Mod listesi Markdown olarak panoya kopyalandı ({0} mod).":
    "Lista de mods copiada como Markdown ({0} {0|mod|mods}).",
  "Mod listesi metin olarak panoya kopyalandı ({0} mod).":
    "Lista de mods copiada como texto ({0} {0|mod|mods}).",
  "Kopyalama hatası: {0}": "Error al copiar: {0}",
  "RimWorld başlatılıyor...": "Iniciando RimWorld...",
  "Oyun başlatılamadı: {0}": "No se pudo iniciar el juego: {0}",
  "Log analiz edilemedi: {0}": "No se pudo analizar el registro: {0}",
  "Kayıt geçmişi yüklenemedi: {0}":
    "No se pudo cargar el historial de guardado: {0}",
  "Geçmiş kaydı silindi.": "Entrada del historial eliminada.",
  "Geçmiş kaydı silinemedi: {0}":
    "No se pudo eliminar la entrada del historial: {0}",
  "Özel sıralama kuralları yüklenemedi: {0}":
    "No se pudieron cargar las reglas personalizadas: {0}",
  "Özel sıralama kuralı eklendi.": "Regla personalizada añadida.",
  "Kural eklenemedi: {0}": "No se pudo añadir la regla: {0}",
  "Özel sıralama kuralı silindi.": "Regla personalizada eliminada.",
  "Kural silinemedi: {0}": "No se pudo eliminar la regla: {0}",

  // Relative times
  "Hiç güncellenmedi": "Nunca actualizado",
  "Az önce": "Ahora mismo",
  "{0} dk önce": "Hace {0} min",
  "{0} sa önce": "Hace {0} h",
  "{0} gün önce": "Hace {0} {0|día|días}",
};
