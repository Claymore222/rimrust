import type { MessageKey } from ".";

/** Russian texts, keyed by the Turkish text used in the code. See `formatMessage` for `{0}`. */
export const ru: Record<MessageKey, string> = {
  // Shared
  "Kapat": "Закрыть",
  "İptal": "Отмена",
  "İptal Et": "Отменить",
  "Temizle": "Очистить",
  "Yenile": "Обновить",
  "Seç": "Обзор",
  "Kopyala": "Копировать",
  "Ekle": "Добавить",
  "Aç": "Открыть",
  "Hata": "Ошибка",
  "Hazır": "Готово",
  "Kurulu": "Установлен",
  "Aktif": "Активен",
  "Pasif": "Неактивен",
  "Aktif Et": "Активировать",
  "Pasif Yap": "Деактивировать",
  "Tümü": "Все",
  "Tümü ({0})": "Все ({0})",
  "Hatalar ({0})": "Ошибки ({0})",
  "Uyarılar ({0})": "Предупреждения ({0})",
  "Aramayı temizle": "Очистить поиск",
  "{0} mod": "Модов: {0}",
  "Açıklama": "Описание",
  "Bağımlılıklar ({0})": "Зависимости ({0})",
  "Kaydediliyor...": "Сохранение...",
  "Klasör açılamadı: {0}": "Не удалось открыть папку: {0}",
  "Bağlantı açılamadı: {0}": "Не удалось открыть ссылку: {0}",
  "Panoya kopyalanamadı.": "Не удалось скопировать в буфер обмена.",
  "Önizleme görseli yok": "Нет изображения предпросмотра",
  "{0} önizleme": "Предпросмотр {0}",
  "Belirtilmemiş": "Не указано",

  // Status bar
  "Toplam": "Всего",
  "Kaydedilmedi": "Не сохранено",
  "Taranıyor...": "Сканирование...",
  "Sıralanıyor...": "Сортировка...",
  "Bildirimi kapat": "Закрыть уведомление",
  "Topluluk Sıralama Kurallarını yönetmek için tıklayın":
    "Нажмите, чтобы управлять правилами сортировки сообщества",
  "Kurallar Kapalı": "Правила выкл.",
  "Kurallar: {0}": "Правила: {0}",
  "Kural Yok": "Нет правил",

  // Top bar
  "RimWorld Sürümü: {0}": "Версия RimWorld: {0}",
  "Ana sekmeler": "Основные вкладки",
  "Mod Yöneticisi": "Менеджер модов",
  "Güncellemeler": "Обновления",
  "İndirmeler": "Загрузки",
  "Varsayılan Liste": "Список по умолчанию",
  "Hızlı profil seçici": "Быстрый выбор профиля",
  "Kayıtlı Profiller": "Сохранённые профили",
  "Henüz kayıtlı profil yok.": "Сохранённых профилей пока нет.",
  "Profilleri Yönet...": "Управление профилями...",
  "Oyun veya Config klasörü eksik. Ayarlamak için tıklayın.":
    "Папка игры или Config не указана. Нажмите, чтобы настроить.",
  "Yol Ayarla": "Указать пути",
  "Geri Al (Ctrl+Z)": "Отменить (Ctrl+Z)",
  "Geri Al": "Отменить",
  "Yinele (Ctrl+Y)": "Повторить (Ctrl+Y)",
  "Yinele": "Повторить",
  "Doğrulama Sorunlarını Göster / Gizle":
    "Показать / скрыть проблемы проверки",
  "{0|Sorun|Sorun}": "{0|Проблема|Проблем}",
  "Sorun Yok": "Проблем нет",
  "RimRust v{0} indirilebilir — yüklemek için tıklayın":
    "Доступна версия RimRust v{0} — нажмите для установки",
  "v{0} Hazır": "v{0} готово",
  "Ayarlar": "Настройки",

  // Delete mod
  "Modu Sil": "Удалить мод",
  "Modu Sil...": "Удалить мод...",
  "Silinecek Klasör": "Папка для удаления",
  "Bu mod Steam Workshop klasöründe ({0}). Steam aboneliğin devam ediyorsa Steam istemcisi modu tekrar indirebilir; kalıcı kaldırmak için Steam'den abonelikten çıkman gerekir.":
    "Этот мод находится в папке Steam Workshop ({0}). Если вы всё ещё подписаны на него, Steam может загрузить его снова. Чтобы удалить мод навсегда, отпишитесь от него в Steam.",
  "Bu modun klasörü ({0}) ve varsa SteamCMD önbelleği kalıcı olarak silinecek. Bu işlem geri alınamaz.":
    "Папка этого мода ({0}) и его кэш SteamCMD (если есть) будут удалены навсегда. Это действие нельзя отменить.",
  "Workshop'ta Aç": "Открыть в Workshop",
  "Siliniyor...": "Удаление...",
  "Yine de Klasörü Sil": "Всё равно удалить папку",
  "Kalıcı Olarak Sil": "Удалить навсегда",

  // Log analyzer
  "Player.log Hata Analizcisi": "Анализатор ошибок Player.log",
  "Player.log yolu aranıyor...": "Поиск файла Player.log...",
  "Farklı Log Seç": "Выбрать другой лог",
  "Log analizcisini kapat": "Закрыть анализатор логов",
  "{0} satır": "Строк: {0}",
  "Hata, stack trace veya mod ara...":
    "Поиск ошибок, трассировок стека или модов...",
  "Player.log analiz ediliyor...": "Анализ Player.log...",
  "Player.log dosyası bulunamadı": "Файл Player.log не найден",
  "RimWorld henüz çalıştırılmamış olabilir veya yapılandırma yolu farklı bir klasörde olabilir. “Farklı Log Seç” ile manuel dosya seçebilirsiniz.":
    "Возможно, RimWorld ещё не запускалась или папка конфигурации находится в другом месте. Нажмите «Выбрать другой лог», чтобы указать файл вручную.",
  "Arama filtresiyle eşleşen log kaydı bulunamadı.":
    "Записей в логе по вашему запросу не найдено.",
  "Bu kategoride hata veya uyarı bulunmadı.":
    "В этой категории ошибок и предупреждений нет.",
  "Modu incele: {0}": "Показать мод: {0}",

  // Profiles
  "Mod Profilleri, İçe Aktarma & Kayıt Geçmişi":
    "Профили модов, импорт и история сохранений",
  "Profilleri yönetin, RimPy XML veya RimWorld Save (.rws) içe aktarın ya da eski kayıtlara dönün.":
    "Управляйте профилями, импортируйте списки RimPy XML или сохранения RimWorld (.rws) либо возвращайтесь к предыдущим спискам.",
  "Profilleri kapat": "Закрыть профили",
  "Profiller & İçe Aktar": "Профили и импорт",
  "Kayıt Geçmişi (Diff)": "История сохранений (Diff)",
  "Yeni Profil Kaydet": "Сохранить новый профиль",
  "Mevcut aktif liste:": "Текущий активный список:",
  "mod": "мод.",
  "Profil adı (örn. Ortaçağ 1.6, Combat Extended)":
    "Название профиля (напр. Средневековье 1.6, Combat Extended)",
  "Açıklama (isteğe bağlı)": "Описание (необязательно)",
  "Mevcut Listeyi Profil Olarak Kaydet":
    "Сохранить текущий список как профиль",
  "Kayıtlı Profiller ({0})": "Сохранённые профили ({0})",
  "Henüz kayıtlı profil yok. Yukarıdan mevcut mod listenizi profil olarak kaydedebilirsiniz.":
    "Сохранённых профилей пока нет. Вы можете сохранить текущий список модов как профиль выше.",
  "Seçili": "Выбран",
  "Güncellendi: {0}": "Обновлено: {0}",
  "Yükle": "Загрузить",
  "Bu profili mevcut aktif mod listesiyle güncelle":
    "Обновить этот профиль текущим активным списком модов",
  "Üzerine Kaydet": "Перезаписать",
  "Profili sil": "Удалить профиль",
  "{0} profilini sil": "Удалить профиль {0}",
  "İçe & Dışa Aktarma (XML / Save .rws)":
    "Импорт и экспорт (XML / Сохранение .rws)",
  "RimPy / XML İçe Aktar": "Импорт RimPy / XML",
  "Save (.rws) Dosyasından Çek": "Загрузить из сохранения (.rws)",
  "XML Dışa Aktar": "Экспорт в XML",
  "Metin Kopyala": "Копировать текстом",
  "İçe aktarılan listede kurulu olmayan {0} mod bulundu":
    "В импортированном списке найдено неустановленных модов: {0}",
  "Eksik Modları İndir ({0})": "Скачать недостающие моды ({0})",
  "Eksik mod özetini kapat": "Закрыть сводку недостающих модов",
  "Workshop ID yok": "Нет Workshop ID",
  "ModsConfig.xml Kayıt Geçmişi ({0})":
    "История сохранений ModsConfig.xml ({0})",
  "Her kaydetmede otomatik anlık görüntü alınır. Mevcut listenle farkını inceleyip tek tıkla dönebilirsin.":
    "При каждом сохранении автоматически создаётся снимок. Сравните его с текущим списком и вернитесь к нему в один клик.",
  "Henüz kayıt geçmişi yok. Mod listeni kaydettiğinde (Ctrl+S) anlık görüntüler burada görünecek.":
    "Истории сохранений пока нет. Снимки появятся здесь после сохранения списка модов (Ctrl+S).",
  "+{0} eklenir": "+{0} добавится",
  "-{0} çıkarılır": "-{0} удалится",
  "Mevcut liste ile aynı": "Совпадает с текущим списком",
  "Geçmiş liste yüklendi ({0} mod). Kaydetmek için Ctrl+S.":
    "Предыдущий список загружен (модов: {0}). Нажмите Ctrl+S для сохранения.",
  "Bu Listeye Dön": "Вернуться к этому списку",
  "Bu geçmiş kaydını sil": "Удалить эту запись истории",
  "Geçmiş kaydını sil": "Удалить запись истории",
  "Bu anlık görüntü şu anki aktif mod listenle aynı modları içeriyor.":
    "Этот снимок содержит те же моды, что и ваш текущий активный список.",
  "Geri Dönünce Eklenecek ({0})": "Будет добавлено ({0})",
  "Geri Dönünce Çıkarılacak ({0})": "Будет удалено ({0})",

  // Settings
  "RimWorld Oyun Klasörü": "Папка игры RimWorld",
  "C:\\Program Files\\Epic Games\\RimWorld veya Steam\\...\\RimWorld":
    "C:\\Program Files\\Epic Games\\RimWorld или Steam\\...\\RimWorld",
  "Yerel Modlar Klasörü (Mods)": "Папка локальных модов (Mods)",
  "Oyun klasörünü seçtiğinizde otomatik doldurulur (<Oyun>/Mods)":
    "Заполняется автоматически при выборе папки игры (<Игра>/Mods)",
  "Yapılandırma Klasörü (ModsConfig.xml)":
    "Папка конфигурации (ModsConfig.xml)",
  "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config":
    "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config",
  "Steam Workshop Klasörü (294100) — İsteğe Bağlı (Steam)":
    "Папка Steam Workshop (294100) — необязательно (Steam)",
  "Epic / GOG kullanıyorsanız boş bırakabilirsiniz":
    "Можно оставить пустым при использовании Epic / GOG",
  "RimWorld klasör yolları otomatik algılandı.":
    "Папки RimWorld определены автоматически.",
  "Klasör yolları algılanamadı.": "Не удалось определить папки.",
  "Mods ve Config yolları otomatik dolduruldu.":
    "Пути к папкам Mods и Config заполнены автоматически.",
  "Klasör seçilemedi: {0}": "Не удалось выбрать папку: {0}",
  "SteamCMD dosyası seçilemedi: {0}": "Не удалось выбрать файл SteamCMD: {0}",
  "Topluluk kuralları güncellendi ({0} kural).":
    "Правила сообщества обновлены (правил: {0}).",
  "Kurallar güncellenemedi: {0}": "Не удалось обновить правила: {0}",
  "Ayarlar kaydedilemedi: {0}": "Не удалось сохранить настройки: {0}",
  "İsteğe Bağlı": "Необязательно",
  "Ayarlanmadı": "Не указано",
  "Mevcut": "Найдено",
  "Bulunamadı": "Не найдено",
  "Kontrol ediliyor...": "Проверка...",
  "RimRust Ayarları": "Настройки RimRust",
  "Oyun klasörlerini, SteamCMD yolunu ve sıralama seçeneklerini yapılandırın.":
    "Настройте папки игры, путь к SteamCMD и параметры сортировки.",
  "Ayarları kapat": "Закрыть настройки",
  "Dil": "Язык",
  "Arayüz Dili": "Язык интерфейса",
  "Seçtiğin anda uygulanır ve kaydedilir.":
    "Применяется и сохраняется сразу после выбора.",
  "Sistem Dili": "Системный язык",
  "Klasör Yolları": "Пути к папкам",
  "Algılanıyor...": "Определение...",
  "Otomatik Algıla": "Автоопределение",
  "Sadece {0}'nü seçmen yeterli; Yerel Modlar ({1}) ve {2} klasörleri otomatik doldurulur. Epic Games / GOG kullanıyorsan Steam Workshop alanını boş bırakabilirsin.":
    "Достаточно выбрать «{0}»: папки локальных модов ({1}) и {2} заполнятся автоматически. Если вы используете Epic Games / GOG, поле Steam Workshop можно оставить пустым.",
  "SteamCMD (İsteğe Bağlı)": "SteamCMD (необязательно)",
  "Otomatik bulunamadı": "Не обнаружен",
  "Algılanan yol:": "Найденный путь:",
  "Bilgisayarınızda zaten kurulu bir {0} varsa aşağıdan seçebilir veya Workshop panelinden tek tıkla kurabilirsiniz.":
    "Если на вашем компьютере уже установлен {0}, выберите его ниже или установите в один клик на панели Workshop.",
  "Örn. C:\\steamcmd\\steamcmd.exe (boşsa otomatik algılanır)":
    "Напр. C:\\steamcmd\\steamcmd.exe (если пусто — автоопределение)",
  "Özel yolu temizle": "Очистить пользовательский путь",
  "Topluluk Sıralama Kuralları": "Правила сортировки сообщества",
  "Sıralamada Topluluk Kurallarını Kullan":
    "Использовать правила сообщества при сортировке",
  "Modların kendi About.xml kurallarına ek olarak RimSort/RimPy topluluk sıralama veritabanını uygular.":
    "Применяет базу правил сортировки сообщества RimSort/RimPy в дополнение к правилам из About.xml каждого мода.",
  "{0} kural yüklü": "Загружено правил: {0}",
  "Yerel kural veritabanı henüz indirilmedi":
    "Локальная база правил ещё не загружена",
  "Son güncelleme: {0}": "Последнее обновление: {0}",
  "Güncelleniyor...": "Обновление...",
  "Kuralları Güncelle": "Обновить правила",
  "Kendi özel yükleme sırası kurallarınızı ({0} / {1}) yönetin.":
    "Управляйте собственными правилами порядка загрузки ({0} / {1}).",
  "Özel Sıralama Kurallarını Yönet": "Управление пользовательскими правилами",
  "Oyun Başlatma Ayarları": "Параметры запуска игры",
  "Steam üzerinden başlat ({0})": "Запускать через Steam ({0})",
  "Epic Games / GOG için kapalı bırakın; RimWorld yürütülebilir dosyası doğrudan başlatılır.":
    "Оставьте выключенным для Epic Games / GOG — исполняемый файл RimWorld будет запускаться напрямую.",
  "Başlatma Argümanları (boşlukla ayrılmış)":
    "Аргументы запуска (через пробел)",
  "Uygulama Güncellemesi (RimRust v{0})":
    "Обновление приложения (RimRust v{0})",
  "Güncel": "Актуально",
  "v{0} mevcut": "Доступна v{0}",
  "Denetleniyor...": "Проверка...",
  "Yüklü sürüm:": "Установленная версия:",
  "Yeni sürüm hazır:": "Доступна новая версия:",
  "Güncelleme Denetle": "Проверить обновления",
  "Kuruluyor ve yeniden başlatılıyor...": "Установка и перезапуск...",
  "Güncelleme indiriliyor...": "Загрузка обновления...",
  "Yeniden Başlatılıyor...": "Перезапуск...",
  "İndiriliyor...": "Загрузка...",
  "İndir ve Yeniden Başlat": "Скачать и перезапустить",
  "Güncelleme sırasında ayarların, profillerin, kayıt geçmişin ve mod yedeklerin eksiksiz korunur.":
    "Ваши настройки, профили, история сохранений и резервные копии модов сохранятся при обновлении.",
  "Kaydet ve Yeniden Tara": "Сохранить и пересканировать",

  // Tools
  "Config dosyaları taranamadı: {0}":
    "Не удалось просканировать файлы конфигурации: {0}",
  "todds başarıyla kuruldu.": "todds успешно установлен.",
  "todds kurulamadı: {0}": "Не удалось установить todds: {0}",
  "todds başlatılamadı: {0}": "Не удалось запустить todds: {0}",
  "DDS temizleme başlatılamadı: {0}": "Не удалось запустить очистку DDS: {0}",
  "todds işlemi iptal edildi.": "Задача todds отменена.",
  "İptal edilemedi: {0}": "Не удалось отменить: {0}",
  "{0} config dosyası silindi.": "Удалено файлов конфигурации: {0}.",
  "Config dosyaları silinemedi: {0}":
    "Не удалось удалить файлы конфигурации: {0}",
  "Dosya açılamadı: {0}": "Не удалось открыть файл: {0}",
  "RimRust Bakım & Performans Araçları":
    "Инструменты обслуживания и производительности RimRust",
  "DDS doku optimizasyonu ile açılışı hızlandırın veya artık mod ayar dosyalarını temizleyin.":
    "Ускорьте загрузку с помощью DDS-текстур или очистите оставшиеся файлы настроек удалённых модов.",
  "Araçları kapat": "Закрыть инструменты",
  "DDS Doku Optimizasyonu (todds)": "Оптимизация текстур DDS (todds)",
  "Artık Config Temizleyici (Mod_*.xml)":
    "Очистка лишних конфигов (Mod_*.xml)",
  "RimWorld her açılışta PNG mod dokularını CPU'da sıkıştırır. {0} ile dokuları bir kez {1} formatına çevirerek ({2} modu ile birlikte) oyun açılışını %50–70 hızlandırabilirsin.":
    "При каждом запуске RimWorld сжимает PNG-текстуры модов на процессоре. Конвертируйте текстуры один раз в формат {1} с помощью {0} (вместе с модом {2}), чтобы ускорить запуск игры на 50–70%.",
  "todds Durumu": "Статус todds",
  "todds Hazır": "todds готов",
  "todds Kurulu Değil": "todds не установлен",
  "Kuruluyor...": "Установка...",
  "todds Kur": "Установить todds",
  "Kapsam": "Область",
  "Aktif Modlar": "Активные моды",
  "Tüm Modlar": "Все моды",
  "Kalite Profili": "Качество",
  "Yüksek (BC7)": "Высокое (BC7)",
  "Dengeli (BC3)": "Сбалансированное (BC3)",
  "Hızlı (BC1)": "Быстрое (BC1)",
  "DDS'ye Dönüştür": "Конвертировать в DDS",
  "DDS Dosyalarını Temizle (Geri Al)": "Удалить файлы DDS (отменить)",
  "Canlı Çıktı": "Вывод в реальном времени",
  "Çalışıyor...": "Выполняется...",
  "Tamamlandı": "Завершено",
  "todds çıktısı işlem başlatıldığında burada canlı olarak görünecek...":
    "Вывод todds появится здесь после запуска задачи...",
  "Toplam:": "Всего:",
  "Yetim (Kurulu Değil):": "Осиротевшие (мод не установлен):",
  "Yetim (Kurulu Değil)": "Осиротевший (не установлен)",
  "Tüm Yetimleri Seç ({0})": "Выбрать все осиротевшие ({0})",
  "Seçimi Temizle": "Снять выделение",
  "Emin misin? ({0} sil)": "Вы уверены? (Удалить {0})",
  "Seçilenleri Sil ({0})": "Удалить выбранные ({0})",
  "Yetimler ({0})": "Осиротевшие ({0})",
  "Eşleşenler ({0})": "Связанные ({0})",
  "Dosya veya mod adı ara...": "Поиск по имени файла или мода...",
  "Config klasörü taranıyor...": "Сканирование папки конфигурации...",
  "Artık (yetim) mod config dosyası bulunmadı.":
    "Лишних (осиротевших) файлов конфигурации модов не найдено.",
  "Bu filtreyle eşleşen Mod_*.xml dosyası yok.":
    "Нет файлов Mod_*.xml, соответствующих фильтру.",
  "Klasörde göster: {0}": "Показать в папке: {0}",
  "{0} dosyasını klasörde göster": "Показать файл {0} в папке",

  // User rules
  "Şundan Sonra Yükle (loadAfter)": "Загружать после (loadAfter)",
  "Sonra Yükle": "Загружать после",
  "Şundan Önce Yükle (loadBefore)": "Загружать до (loadBefore)",
  "Önce Yükle": "Загружать до",
  "En Üste Sabitle (loadTop)": "Закрепить вверху (loadTop)",
  "En Üstte": "Вверху",
  "En Alta Sabitle (loadBottom)": "Закрепить внизу (loadBottom)",
  "En Altta": "Внизу",
  "Özel Sıralama Kuralları": "Пользовательские правила сортировки",
  "Otomatik sıralamada her zaman uygulanacak kişisel yükleme kuralları tanımlayın.":
    "Задайте собственные правила порядка загрузки, которые всегда будут применяться при автосортировке.",
  "Yeni Kural Ekle": "Добавить новое правило",
  "Kaynak Mod": "Мод",
  "Mod seçin...": "Выберите мод...",
  "Kural Türü": "Тип правила",
  "Hedef Mod": "Целевой мод",
  "Hedef mod seçin...": "Выберите целевой мод...",
  "Not (isteğe bağlı — örn. yama çakışması nedeniyle)":
    "Примечание (необязательно — напр. из-за конфликта патчей)",
  "Kural Ekle": "Добавить правило",
  "Kayıtlı Kurallar ({0})": "Сохранённые правила ({0})",
  "Henüz özel sıralama kuralı tanımlanmadı. Yukarıdan veya herhangi bir moda sağ tıklayıp “Özel Sıralama Kuralı...” seçerek ekleyebilirsiniz.":
    "Пользовательских правил пока нет. Добавьте правило выше или нажмите правой кнопкой по любому моду и выберите «Пользовательское правило сортировки...».",
  "Kuralı sil": "Удалить правило",

  // Action sidebar
  "Liste": "Список",
  "ModsConfig.xml dosyasına kaydet (Ctrl+S)":
    "Сохранить в ModsConfig.xml (Ctrl+S)",
  "Kaydediliyor": "Сохранение",
  "Kaydet": "Сохранить",
  "Bağımlılıklar + Topluluk Kuralları ile otomatik sırala":
    "Автосортировка по зависимостям и правилам сообщества",
  "Sadece mod About.xml kuralları ile otomatik sırala":
    "Автосортировка только по правилам About.xml модов",
  "Sırala": "Сортировать",
  "Mod klasörlerini yeniden tara": "Пересканировать папки модов",
  "Son kaydedilen ModsConfig.xml durumuna geri dön":
    "Вернуться к последнему сохранённому ModsConfig.xml",
  "Geri Yükle": "Восстановить",
  "Yalnızca Core ve resmi DLC'leri aktif bırak":
    "Оставить активными только Core и официальные DLC",
  "Araçlar": "Инструменты",
  "Mod Profilleri ve RimPy XML İçe/Dışa Aktarma":
    "Профили модов и импорт/экспорт RimPy XML",
  "Profiller": "Профили",
  "Log İncele": "Анализ лога",
  "DDS Doku Optimizasyonu (todds) ve Artık Config Temizleyici":
    "Оптимизация текстур DDS (todds) и очистка лишних конфигов",
  "RimWorld'ü başlat": "Запустить RimWorld",
  "Başlatılıyor...": "Запуск...",
  "Oyunu Başlat": "Запустить игру",

  // Issues drawer
  "Kurulu Değil": "Не установлен",
  "Eksik Bağımlılık": "Отсутствует зависимость",
  "Uyumsuz Mod": "Несовместимый мод",
  "Sürüm Uyumsuz": "Несоответствие версии",
  "Sıralama Hatası": "Неверный порядок загрузки",
  "Çift PackageId": "Дубликат packageId",
  "Bağımlılık Döngüsü": "Циклическая зависимость",
  "Doğrulama sorunları paneli": "Панель проблем проверки",
  "Doğrulama & Sıralama Sorunları": "Проблемы проверки и порядка загрузки",
  "Kurulu olmayan modları aktif listeden çıkar":
    "Убрать неустановленные моды из активного списка",
  "Kurulu Olmayanları Çıkar ({0})": "Убрать неустановленные ({0})",
  "Tüm Eksikleri İndir ({0})": "Скачать все недостающие ({0})",
  "Sorunlar panelini kapat": "Закрыть панель проблем",
  "Aktif mod listesinde bu kategoride sorun bulunmadı.":
    "В активном списке модов нет проблем этой категории.",
  "SteamCMD ile indir (#{0})": "Скачать через SteamCMD (#{0})",
  "İndir (SteamCMD)": "Скачать (SteamCMD)",
  "Sıralama Uyarısı": "Предупреждение сортировки",

  // Context menu
  "Kopyalandı: {0}": "Скопировано: {0}",
  "{0} işlemleri": "Действия для {0}",
  "Mod Klasörünü Aç": "Открыть папку мода",
  "Steam Workshop'ta Aç": "Открыть в Steam Workshop",
  "packageId Kopyala": "Копировать packageId",
  "Workshop'ta TR Çeviri Ara": "Найти турецкий перевод в Workshop",
  "Özel Sıralama Kuralı...": "Пользовательское правило сортировки...",
  "Mod Ayar Dosyaları (Config)": "Файлы настроек мода (Config)",
  "Renk Etiketi Ata": "Назначить цветовую метку",
  "Renk etiketini temizle": "Убрать цветовую метку",
  "Altın (Çekirdek)": "Золотой (Ядро)",
  "Zümrüt (İçerik)": "Изумрудный (Контент)",
  "Mavi (Arayüz / QoL)": "Синий (Интерфейс / QoL)",
  "Mor (Kütüphane)": "Фиолетовый (Библиотека)",
  "Kırmızı (Dikkat)": "Красный (Внимание)",
  "Turuncu (Test)": "Оранжевый (Тест)",

  // Mod details and rows
  "Mod seçilmedi": "Мод не выбран",
  "Detaylarını, bağımlılıklarını ve önizlemesini görmek için listeden bir mod seçin.":
    "Выберите мод из списка, чтобы увидеть подробности, зависимости и предпросмотр.",
  "Eksik": "Отсутствует",
  "Renk etiketi": "Цветовая метка",
  "Geliştirici:": "Автор:",
  "Bilinmiyor": "Неизвестно",
  "Mod klasörünü aç": "Открыть папку мода",
  "Steam Workshop sayfasını aç": "Открыть страницу Steam Workshop",
  "Steam Workshop'ta bu mod için Türkçe çeviri ara":
    "Найти турецкий перевод этого мода в Steam Workshop",
  "Kopyalamak için tıklayın": "Нажмите, чтобы скопировать",
  "Sürümler": "Версии",
  "RimWorld v{0} sürümü listelenmiyor.": "Версия RimWorld v{0} не указана.",
  "Uyarılar & Sorunlar": "Предупреждения и проблемы",
  "İndirme sayfasını aç": "Открыть страницу загрузки",
  "Uyumsuz Modlar ({0})": "Несовместимые моды ({0})",
  "Bu mod için açıklama bulunmuyor.": "У этого мода нет описания.",
  "Bu mod aktif listende ama kurulu değil. Kurunca aynı sırada yerini alır. Artık istemiyorsan Pasif Yap ile listeden çıkarabilirsin.":
    "Этот мод есть в активном списке, но не установлен. После установки он займёт ту же позицию. Если он больше не нужен, уберите его кнопкой «Деактивировать».",
  "Sürüm uyumsuz (Desteklenen: {0})":
    "Несоответствие версии (поддерживаются: {0})",
  "About.xml uyarısı: {0}": "Предупреждение About.xml: {0}",

  // Mod lists
  "Kaynak filtresi": "Фильтр по источнику",
  "Resmi": "Официальные",
  "Yerel": "Локальные",
  "Sürüm uyumluluğu filtresi": "Фильтр совместимости версий",
  "Tüm Sürümler": "Все версии",
  "Uyumlu": "Совместимые",
  "Uyumsuz": "Несовместимые",
  "Renk filtresi: {0}": "Фильтр по цвету: {0}",
  "Pasif Modlar": "Неактивные моды",
  "Buraya bırak → Pasif Yap": "Перетащите сюда → Деактивировать",
  "Buraya bırak → Aktif Et": "Перетащите сюда → Активировать",
  "Pasif modlarda ara... (Ctrl+F)": "Поиск среди неактивных модов... (Ctrl+F)",
  "Pasif modlar listesi": "Список неактивных модов",
  "Gösterilecek pasif mod yok.": "Нет неактивных модов для отображения.",
  "Seçili modları aktif et ({0})": "Активировать выбранные моды ({0})",
  "Seçili modları aktif et": "Активировать выбранные моды",
  "Seçili modları pasif yap ({0})": "Деактивировать выбранные моды ({0})",
  "Seçili modları pasif yap": "Деактивировать выбранные моды",
  "Aktif modu yukarı taşı": "Переместить активный мод выше",
  "Aktif modu aşağı taşı": "Переместить активный мод ниже",
  "Aktif modlarda ara...": "Поиск среди активных модов...",
  "Aktif modlar listesi": "Список активных модов",
  "Aktif mod yok. Çift tıklayarak veya sürükleyerek ekleyin.":
    "Активных модов нет. Добавьте их двойным кликом или перетаскиванием.",
  "Filtreyle eşleşen aktif mod bulunamadı.":
    "Нет активных модов, соответствующих фильтру.",

  // Downloads
  "Sırada": "В очереди",
  "İndiriliyor": "Загрузка",
  "Kuruluyor": "Установка",
  "İptal Edildi": "Отменено",
  "İndirme Kuyruğu": "Очередь загрузок",
  "{0} aktif / {1}": "Активно: {0} / {1}",
  "Tamamlananları Temizle": "Очистить завершённые",
  "SteamCMD Konsolu": "Консоль SteamCMD",
  "({0} satır)": "(строк: {0})",
  "SteamCMD çıktısı burada canlı olarak görüntülenecek...":
    "Вывод SteamCMD будет отображаться здесь...",
  "{0} konsol satırı panoya kopyalandı.":
    "Скопировано строк консоли в буфер обмена: {0}.",
  "Konsol çıktısı panoya kopyalanamadı.":
    "Не удалось скопировать вывод консоли в буфер обмена.",
  "İndirmeler & SteamCMD Konsolu": "Загрузки и консоль SteamCMD",
  "Geçen süre": "Прошло времени",
  "tamamlandı": "завершено",
  "indiriliyor": "загружается",
  "sırada": "в очереди",
  "hata": "ошибок",
  "Şu an kuruluyor:": "Сейчас устанавливается:",
  "Şu an indiriliyor:": "Сейчас загружается:",
  "SteamCMD hazırlanıyor...": "Подготовка SteamCMD...",
  "İndirme kuyruğu tamamlandı.": "Очередь загрузок завершена.",
  "Aktif & Sırada ({0})": "Активные и в очереди ({0})",
  "Tamamlandı ({0})": "Завершённые ({0})",
  "Hatalı ({0})": "С ошибкой ({0})",
  "Kuyrukta ara...": "Поиск по очереди...",
  "Aktif indirme yok": "Нет активных загрузок",
  "Steam Workshop veya Güncellemeler sekmesinden mod veya koleksiyon ekleyerek indirmeleri burada canlı takip edebilirsin.":
    "Добавляйте моды или коллекции на вкладках Steam Workshop или «Обновления», чтобы отслеживать загрузку здесь.",
  "Steam Workshop'a Git": "Перейти в Steam Workshop",
  "Güncellemeleri Gör": "Показать обновления",
  "Bu filtreyle eşleşen indirme kaydı yok.":
    "Нет загрузок, соответствующих фильтру.",
  "Yeni satır geldiğinde otomatik aşağı kaydır":
    "Автоматически прокручивать вниз при появлении новых строк",
  "Oto-Kaydır": "Автопрокрутка",
  "Konsol çıktısını panoya kopyala":
    "Скопировать вывод консоли в буфер обмена",
  "Konsolu temizle": "Очистить консоль",
  "SteamCMD çıktısı indirme başladığında burada canlı olarak görüntülenecek...":
    "Вывод SteamCMD появится здесь после начала загрузки...",

  // Updates
  "Mevcut Sürüm": "Текущая версия",
  "Mod Güncellemeleri": "Обновления модов",
  "güncelleme mevcut": "доступно обновлений",
  "uyumlu": "совместимо",
  "riskli / sürüm uyuşmuyor": "рискованно / другая версия",
  "geri alınabilir yedek": "резервных копий",
  "Güncellemeleri Denetle": "Проверить обновления",
  "Yalnızca {0} uyumlu olarak işaretlenmiş modları güvenle günceller":
    "Безопасно обновляет только моды, отмеченные как совместимые с {0}",
  "Uyumluları Güncelle ({0})": "Обновить совместимые ({0})",
  "Dikkat: Mevcut RimWorld sürüm etiketi olmayan veya belirsiz modları da günceller.":
    "Внимание: также обновит моды без тега текущей версии RimWorld или с неясной совместимостью.",
  "Tümünü Güncelle ({0})": "Обновить все ({0})",
  "Güncelleme Olanlar ({0})": "Доступны обновления ({0})",
  "{0} Uyumlu ({1})": "Совместимые с {0} ({1})",
  "Riskli / Uyumsuz ({0})": "Рискованные / несовместимые ({0})",
  "Yedeği Olanlar / Geri Al ({0})": "С резервной копией / откат ({0})",
  "Mod adı, packageId veya ID ara...": "Поиск по названию, packageId или ID...",
  "{0} indirme işlemi tamamlandı.": "Завершено загрузок: {0}.",
  "({0} aktif / {1} toplam)": "(активно: {0} / всего: {1})",
  "İndirmeler & Konsolu Gör": "Открыть загрузки и консоль",
  "Güncellemeleri kontrol etmeye hazır": "Готово к проверке обновлений",
  "SteamCMD ile indirilen modlarınızın güncel olup olmadığını ve {0} sürümüyle uyumluluğunu tek tıkla denetleyin.":
    "Проверьте в один клик наличие обновлений и совместимость с версией {0} для модов, загруженных через SteamCMD.",
  "Tüm takip edilen modlar güncel!": "Все отслеживаемые моды актуальны!",
  "Bu filtreyle eşleşen mod bulunamadı.":
    "Нет модов, соответствующих фильтру.",
  "Tüm takip edilen modları göster ({0})":
    "Показать все отслеживаемые моды ({0})",
  "Steam Workshop sekmesinde aç": "Открыть во вкладке Steam Workshop",
  "Yerel:": "Локально:",
  "Etiket yok": "Нет тегов",
  "Yerel: {0}": "Локально: {0}",
  "Yedek: {0}": "Резервная копия: {0}",
  "{0} Uyumlu": "Совместим с {0}",
  "{0} Etiketi Yok (Riskli)": "Нет тега {0} (рискованно)",
  "Sürüm Etiketi Belirsiz": "Тег версии неясен",
  "Sırada...": "В очереди...",
  "Güncelle": "Обновить",
  "Yine de Güncelle": "Всё равно обновить",
  "Güncelleme öncesi yedeği geri yükle":
    "Восстановить резервную копию до обновления",
  "Geri Yükleniyor...": "Восстановление...",
  "Eski Sürüme Dön": "Откатить версию",
  "Her güncellemeden önce mevcut mod klasörünün otomatik yedeği alınır; bir güncelleme kaydını bozarsa “Eski Sürüme Dön” ile tek tıkla geri yükleyebilirsin.":
    "Перед каждым обновлением автоматически создаётся резервная копия папки мода. Если обновление сломает сохранение, нажмите «Откатить версию» для возврата в один клик.",

  // Workshop catalog
  "{0}B": "{0}K",
  "Workshop ID kopyalandı: #{0}": "Workshop ID скопирован: #{0}",
  "Limitsiz RimWorld Mod Kataloğu (45.000+ Mod)":
    "Безлимитный каталог модов RimWorld (45 000+ модов)",
  "Steam'e giriş yapmadan ve 429 hız sınırına takılmadan tüm RimWorld Workshop modlarını milisaniyeler içinde ara ve SteamCMD ile tek tıkla indir. (~6 MB tek seferlik önbellek indirilir.)":
    "Ищите среди всех модов RimWorld в Steam Workshop за миллисекунды — без входа в Steam и ограничения 429 — и скачивайте в один клик через SteamCMD. (Единоразово загружается кэш ~6 МБ.)",
  "Katalog İndiriliyor...": "Загрузка каталога...",
  "Kataloğu İndir ve Başlat": "Скачать каталог и начать",
  "Veya Web Tarayıcı Moduna Geç": "Или перейти в режим браузера",
  "45.000+ modda anında ara... (ad, yapımcı, packageId, Turkish)":
    "Мгновенный поиск по 45 000+ модам... (название, автор, packageId)",
  "Sürüm filtresi": "Фильтр по версии",
  "Kategori filtresi": "Фильтр по категории",
  "Çeviri": "Перевод",
  "Senaryo": "Сценарий",
  "Aranıyor...": "Поиск...",
  "{0} sonuç": "Найдено: {0}",
  "Kataloğu Güncelle ({0} mod • Son güncelleme: {1})":
    "Обновить каталог (модов: {0} • Обновлено: {1})",
  "Kataloğu Güncelle": "Обновить каталог",
  "Sonuç bulunamadı": "Ничего не найдено",
  "Farklı bir anahtar kelime deneyin veya sürüm/kategori filtresini “Tümü” yapın.":
    "Попробуйте другой запрос или выберите «Все» в фильтре версий/категорий.",
  "{0} Workshop bağımlılığı": "Зависимостей Workshop: {0}",
  "{0} — Yeniden İndir": "{0} — Скачать заново",
  "{0} — Kuyruğa Ekle": "{0} — Добавить в очередь",
  "{0} indir": "Скачать {0}",
  "Daha Fazla Yükle ({0} / {1})": "Загрузить ещё ({0} / {1})",
  "Önizleme için mod seç": "Выберите мод для предпросмотра",
  "Soldaki listeden herhangi bir moda tıklayarak kapak görselini, bağımlılıklarını ve açıklamasını anında görüntüle.":
    "Нажмите на любой мод в списке слева, чтобы сразу увидеть обложку, зависимости и описание.",
  "Detaylar yükleniyor...": "Загрузка сведений...",
  "Yapımcı: {0}": "Автор: {0}",
  "Workshop ID kopyala": "Копировать Workshop ID",
  "Yeniden İndir": "Скачать заново",
  "Kuyruğa Ekle": "Добавить в очередь",
  "+ {0} Bağımlılıkla Ekle": "+ Добавить с зависимостями ({0})",
  "Yorumlar ve tartışmalar için Web Tarayıcı modunda aç":
    "Открыть в режиме браузера для просмотра комментариев и обсуждений",
  "Web'de Aç": "Открыть в браузере",
  "{0} abone": "Подписчиков: {0}",
  "Sürümler:": "Версии:",
  "DLC Kurulu": "DLC установлено",
  "Resmi DLC": "Официальное DLC",
  "İndir": "Скачать",
  "Açıklama yükleniyor...": "Загрузка описания...",
  "Bu mod için Steam Workshop açıklaması bulunamadı.":
    "Описание этого мода в Steam Workshop не найдено.",

  // Workshop browser
  "Pencere kapatıldığında Steam Workshop görünümü devam edecek.":
    "После закрытия окна просмотр Steam Workshop продолжится.",
  "Steam Workshop yükleniyor...": "Загрузка Steam Workshop...",
  "İndiriliyor:": "Загрузка:",
  "Workshop görünüm modu": "Режим просмотра Workshop",
  "Katalog (Limitsiz)": "Каталог (без ограничений)",
  "Web Tarayıcı": "Веб-браузер",
  "Geri": "Назад",
  "Workshop tarayıcısında geri git": "Назад в браузере Workshop",
  "İleri": "Вперёд",
  "Workshop tarayıcısında ileri git": "Вперёд в браузере Workshop",
  "Sayfayı Yenile": "Обновить страницу",
  "Workshop sayfasını yenile": "Обновить страницу Workshop",
  "RimWorld Workshop Ana Sayfa": "Главная страница RimWorld Workshop",
  "RimWorld Workshop ana sayfasına dön":
    "Вернуться на главную страницу RimWorld Workshop",
  "SteamCMD kurulu": "SteamCMD установлен",
  "SteamCMD Hazır": "SteamCMD готов",
  "SteamCMD'yi indir ve otomatik kur":
    "Скачать и автоматически установить SteamCMD",
  "SteamCMD Kur": "Установить SteamCMD",
  "Workshop URL, Mod ID veya Koleksiyon ID yapıştırıp Enter'a basın...":
    "Вставьте ссылку Workshop, ID мода или коллекции и нажмите Enter...",
  "Koleksiyon": "Коллекция",
  "Workshop Öğesi #{0}": "Элемент Workshop #{0}",
  "Steam 429 alsa bile zengin API önizlemesini katalogda aç":
    "Открыть подробный предпросмотр в каталоге, даже если Steam возвращает 429",
  "Detay / Katalogda Gör": "Подробнее / В каталоге",
  "Tüm Koleksiyonu Ekle": "Добавить всю коллекцию",

  // File dialogs
  "Beklenmeyen bir hata oluştu.": "Произошла непредвиденная ошибка.",
  "RimPy / RimSort / ModsConfig XML Seç":
    "Выберите XML-файл RimPy / RimSort / ModsConfig",
  "XML Mod Listesi": "Список модов XML",
  "Mod Listesini XML Olarak Kaydet": "Сохранить список модов как XML",
  "Player.log Dosyası Seç": "Выберите файл Player.log",
  "Log Dosyaları": "Файлы логов",
  "Mevcut SteamCMD Çalıştırılabilir Dosyasını Seç":
    "Выберите исполняемый файл SteamCMD",
  "RimWorld Save (.rws) Seç": "Выберите сохранение RimWorld (.rws)",
  "İndirilebilir yeni bir güncelleme bulunamadı.":
    "Новых обновлений для загрузки не найдено.",

  // App update
  "Yeni RimRust sürümü mevcut: v{0}": "Доступна новая версия RimRust: v{0}",
  "RimRust güncel (v{0}).": "Установлена актуальная версия RimRust (v{0}).",
  "Güncelleme denetlenemedi: {0}": "Не удалось проверить обновления: {0}",
  "Güncelleme kurulamadı: {0}": "Не удалось установить обновление: {0}",

  // Download messages
  "RimWorld Mod Kataloğu indiriliyor (~6 MB)...":
    "Загрузка каталога модов RimWorld (~6 МБ)...",
  "Katalog hazır ({0} mod).": "Каталог готов (модов: {0}).",
  "Katalog güncellenemedi: {0}": "Не удалось обновить каталог: {0}",
  "Workshop indirme işlemi tamamlandı. Mod listesi yenileniyor...":
    "Загрузки из Workshop завершены. Обновление списка модов...",
  "SteamCMD indiriliyor ve kuruluyor...": "Загрузка и установка SteamCMD...",
  "SteamCMD başarıyla kuruldu.": "SteamCMD успешно установлен.",
  "SteamCMD kurulumu başarısız: {0}": "Не удалось установить SteamCMD: {0}",
  "Koleksiyonda indirilebilir öğe bulunamadı.":
    "В коллекции нет элементов для загрузки.",
  "{0}: {1} mod kuyruğa ekleniyor...":
    "{0}: добавление модов в очередь ({1})...",
  "Koleksiyon #{0}": "Коллекция #{0}",
  "Koleksiyon çözümlenemedi: {0}": "Не удалось обработать коллекцию: {0}",
  "Workshop öğesi çözümlenemedi: {0}":
    "Не удалось обработать элемент Workshop: {0}",
  "Sırada bekleniyor...": "Ожидание в очереди...",
  "İndirme başlatılamadı: {0}": "Не удалось начать загрузку: {0}",
  "Kullanıcı tarafından iptal edildi.": "Отменено пользователем.",
  "İndirme kuyruğu iptal edildi.": "Очередь загрузок отменена.",
  "{0} mod için güncelleme mevcut.": "Доступны обновления для модов: {0}.",
  "Tüm takip edilen modlar güncel.": "Все отслеживаемые моды актуальны.",
  "Güncelleme kontrolü başarısız: {0}": "Не удалось проверить обновления: {0}",
  "\"{0}\" eski sürümüne geri yüklendi.":
    "Мод «{0}» восстановлен до предыдущей версии.",
  "Mod #{0} eski sürümüne geri yüklendi.":
    "Мод #{0} восстановлен до предыдущей версии.",
  "Geri yükleme başarısız: {0}": "Не удалось выполнить откат: {0}",

  // Mod list messages
  "Resmi oyun paketleri (Core / DLC) silinemez.":
    "Официальные пакеты игры (Core / DLC) нельзя удалить.",
  "\"{0}\" silindi. Aktif listeden kaldırıldı (ModsConfig.xml için Ctrl+S).":
    "Мод «{0}» удалён и убран из активного списка (Ctrl+S для сохранения ModsConfig.xml).",
  "\"{0}\" silindi.": "Мод «{0}» удалён.",
  "Mod silinemedi: {0}": "Не удалось удалить мод: {0}",
  "{0} mod tarandı ({1} aktif).": "Найдено модов: {0} (активно: {1}).",
  "{0} aktif mod kurulu değil.": "Не установлено активных модов: {0}.",
  "Kaydedilmemiş değişikliklerin korundu.":
    "Ваши несохранённые изменения сохранены.",
  "Tarama hatası: {0}": "Ошибка сканирования: {0}",
  "Zaten son kaydedilen mod listesi yüklü.":
    "Последний сохранённый список модов уже загружен.",
  "Son kaydedilen sıralama geri yüklendi.":
    "Последний сохранённый порядок загрузки восстановлен.",
  "Liste zaten yalnızca Core & resmi DLC'lerden oluşuyor.":
    "В списке уже остались только Core и официальные DLC.",
  "Aktif liste temizlendi ({0} resmi paket bırakıldı).":
    "Активный список очищен (оставлено официальных пакетов: {0}).",
  "Aktif mod listesi temizlendi.": "Активный список модов очищен.",
  "Sıralanacak yeterli aktif mod yok.":
    "Недостаточно активных модов для сортировки.",
  "Sıralama tamamlandı ({0} uyarı var).":
    "Сортировка завершена (предупреждений: {0}).",
  "Mod sırası otomatik olarak düzenlendi.":
    "Порядок модов отсортирован автоматически.",
  "Mod sırası zaten optimal durumda.": "Порядок модов уже оптимален.",
  "Sıralama hatası: {0}": "Ошибка сортировки: {0}",
  "ModsConfig.xml kaydedildi ({0} aktif mod).":
    "ModsConfig.xml сохранён (активных модов: {0}).",
  "ModsConfig.xml kaydedildi (Uyarı: Core aktif değil).":
    "ModsConfig.xml сохранён (предупреждение: Core не активен).",
  "Kaydetme hatası: {0}": "Ошибка сохранения: {0}",
  "Mod kurulu değil: {0}": "Мод не установлен: {0}",
  "{0} zaten aktif.": "{0} уже активен.",
  "{0} aktif edildi.": "{0} активирован.",

  // Profile messages
  "Profiller yüklenemedi: {0}": "Не удалось загрузить профили: {0}",
  "\"{0}\" profili güncellendi ({1} mod).":
    "Профиль «{0}» обновлён (модов: {1}).",
  "\"{0}\" profili kaydedildi ({1} mod).":
    "Профиль «{0}» сохранён (модов: {1}).",
  "Profil kaydedilemedi: {0}": "Не удалось сохранить профиль: {0}",
  "\"{0}\" profili silindi.": "Профиль «{0}» удалён.",
  "Profil silindi.": "Профиль удалён.",
  "Profil silinemedi: {0}": "Не удалось удалить профиль: {0}",
  "\"{0}\" yüklendi ({1} aktif, {2} kurulu değil).":
    "«{0}» загружен (активно: {1}, не установлено: {2}).",
  "\"{0}\" profili yüklendi ({1} mod).":
    "Профиль «{0}» загружен (модов: {1}).",
  "{0} içe aktarıldı ({1} aktif, {2} eksik mod).":
    "Импортировано: {0} (активно: {1}, отсутствует: {2}).",
  "{0} listesi içe aktarıldı ({1} aktif mod).":
    "Список {0} импортирован (активных модов: {1}).",
  "İçe aktarma hatası: {0}": "Ошибка импорта: {0}",
  "Save (.rws) mod listesi yüklendi ({0} aktif, {1} eksik mod).":
    "Список модов из сохранения (.rws) загружен (активно: {0}, отсутствует: {1}).",
  "Save (.rws) mod listesi yüklendi ({0} aktif mod).":
    "Список модов из сохранения (.rws) загружен (активных модов: {0}).",
  "Save dosyası okunamadı: {0}": "Не удалось прочитать файл сохранения: {0}",
  "Mod listesi XML olarak dışa aktarıldı ({0} mod).":
    "Список модов экспортирован в XML (модов: {0}).",
  "Dışa aktarma hatası: {0}": "Ошибка экспорта: {0}",
  "Mod listesi Markdown olarak panoya kopyalandı ({0} mod).":
    "Список модов скопирован в буфер обмена в формате Markdown (модов: {0}).",
  "Mod listesi metin olarak panoya kopyalandı ({0} mod).":
    "Список модов скопирован в буфер обмена как текст (модов: {0}).",
  "Kopyalama hatası: {0}": "Ошибка копирования: {0}",
  "RimWorld başlatılıyor...": "Запуск RimWorld...",
  "Oyun başlatılamadı: {0}": "Не удалось запустить игру: {0}",
  "Log analiz edilemedi: {0}": "Не удалось проанализировать лог: {0}",
  "Kayıt geçmişi yüklenemedi: {0}":
    "Не удалось загрузить историю сохранений: {0}",
  "Geçmiş kaydı silindi.": "Запись истории удалена.",
  "Geçmiş kaydı silinemedi: {0}": "Не удалось удалить запись истории: {0}",
  "Özel sıralama kuralları yüklenemedi: {0}":
    "Не удалось загрузить пользовательские правила: {0}",
  "Özel sıralama kuralı eklendi.": "Пользовательское правило добавлено.",
  "Kural eklenemedi: {0}": "Не удалось добавить правило: {0}",
  "Özel sıralama kuralı silindi.": "Пользовательское правило удалено.",
  "Kural silinemedi: {0}": "Не удалось удалить правило: {0}",

  // Relative times
  "Hiç güncellenmedi": "Никогда не обновлялось",
  "Az önce": "Только что",
  "{0} dk önce": "{0} мин назад",
  "{0} sa önce": "{0} ч назад",
  "{0} gün önce": "{0} дн. назад",
};
