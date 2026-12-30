import type { MessageKey } from ".";

/** Simplified Chinese texts, keyed by the Turkish text used in the code. See `formatMessage` for `{0}`. */
export const zhCN: Record<MessageKey, string> = {
  // Shared
  "Kapat": "关闭",
  "İptal": "取消",
  "İptal Et": "取消",
  "Temizle": "清除",
  "Yenile": "刷新",
  "Seç": "浏览",
  "Kopyala": "复制",
  "Ekle": "添加",
  "Aç": "打开",
  "Hata": "错误",
  "Hazır": "就绪",
  "Kurulu": "已安装",
  "Aktif": "已启用",
  "Pasif": "未启用",
  "Aktif Et": "启用",
  "Pasif Yap": "禁用",
  "Tümü": "全部",
  "Tümü ({0})": "全部（{0}）",
  "Hatalar ({0})": "错误（{0}）",
  "Uyarılar ({0})": "警告（{0}）",
  "Aramayı temizle": "清除搜索",
  "{0} mod": "{0} 个模组",
  "Açıklama": "简介",
  "Bağımlılıklar ({0})": "前置依赖（{0}）",
  "Kaydediliyor...": "正在保存...",
  "Klasör açılamadı: {0}": "无法打开文件夹：{0}",
  "Bağlantı açılamadı: {0}": "无法打开链接：{0}",
  "Panoya kopyalanamadı.": "无法复制到剪贴板。",
  "Önizleme görseli yok": "无预览图",
  "{0} önizleme": "{0} 预览图",
  "Belirtilmemiş": "未指定",

  // Status bar
  "Toplam": "总计",
  "Kaydedilmedi": "未保存",
  "Taranıyor...": "正在扫描...",
  "Sıralanıyor...": "正在排序...",
  "Bildirimi kapat": "关闭通知",
  "Topluluk Sıralama Kurallarını yönetmek için tıklayın":
    "点击管理社区排序规则",
  "Kurallar Kapalı": "规则已关闭",
  "Kurallar: {0}": "规则：{0}",
  "Kural Yok": "无规则",

  // Top bar
  "RimWorld Sürümü: {0}": "RimWorld 版本：{0}",
  "Ana sekmeler": "主标签页",
  "Mod Yöneticisi": "模组管理器",
  "Güncellemeler": "更新",
  "İndirmeler": "下载",
  "Varsayılan Liste": "默认列表",
  "Hızlı profil seçici": "快速切换配置方案",
  "Kayıtlı Profiller": "已保存的配置方案",
  "Henüz kayıtlı profil yok.": "尚无已保存的配置方案。",
  "Profilleri Yönet...": "管理配置方案...",
  "Oyun veya Config klasörü eksik. Ayarlamak için tıklayın.":
    "缺少游戏或配置文件夹。点击进行设置。",
  "Yol Ayarla": "设置路径",
  "Geri Al (Ctrl+Z)": "撤销 (Ctrl+Z)",
  "Geri Al": "撤销",
  "Yinele (Ctrl+Y)": "重做 (Ctrl+Y)",
  "Yinele": "重做",
  "Doğrulama Sorunlarını Göster / Gizle": "显示 / 隐藏验证问题",
  "{0|Sorun|Sorun}": "{0|问题|问题}",
  "Sorun Yok": "无问题",
  "RimRust v{0} indirilebilir — yüklemek için tıklayın":
    "RimRust v{0} 可用 — 点击安装",
  "v{0} Hazır": "v{0} 已就绪",
  "Ayarlar": "设置",

  // Delete mod
  "Modu Sil": "删除模组",
  "Modu Sil...": "删除模组...",
  "Silinecek Klasör": "待删除文件夹",
  "Bu mod Steam Workshop klasöründe ({0}). Steam aboneliğin devam ediyorsa Steam istemcisi modu tekrar indirebilir; kalıcı kaldırmak için Steam'den abonelikten çıkman gerekir.":
    "此模组位于 Steam Workshop 文件夹（{0}）中。如果您仍保持订阅，Steam 可能会重新下载该模组；要彻底移除，请在 Steam 中取消订阅。",
  "Bu modun klasörü ({0}) ve varsa SteamCMD önbelleği kalıcı olarak silinecek. Bu işlem geri alınamaz.":
    "此模组的文件夹（{0}）及其 SteamCMD 缓存（如有）将被永久删除。此操作无法撤销。",
  "Workshop'ta Aç": "在 Workshop 中打开",
  "Siliniyor...": "正在删除...",
  "Yine de Klasörü Sil": "仍然删除文件夹",
  "Kalıcı Olarak Sil": "永久删除",

  // Log analyzer
  "Player.log Hata Analizcisi": "Player.log 错误分析器",
  "Player.log yolu aranıyor...": "正在查找 Player.log...",
  "Farklı Log Seç": "选择其他日志",
  "Log analizcisini kapat": "关闭日志分析器",
  "{0} satır": "{0} 行",
  "Hata, stack trace veya mod ara...": "搜索错误、堆栈跟踪或模组...",
  "Player.log analiz ediliyor...": "正在分析 Player.log...",
  "Player.log dosyası bulunamadı": "未找到 Player.log 文件",
  "RimWorld henüz çalıştırılmamış olabilir veya yapılandırma yolu farklı bir klasörde olabilir. “Farklı Log Seç” ile manuel dosya seçebilirsiniz.":
    "RimWorld 可能尚未运行，或配置路径位于其他文件夹。您可以使用“选择其他日志”手动选择文件。",
  "Arama filtresiyle eşleşen log kaydı bulunamadı.":
    "没有符合搜索条件的日志条目。",
  "Bu kategoride hata veya uyarı bulunmadı.":
    "此分类下没有错误或警告。",
  "Modu incele: {0}": "查看模组：{0}",

  // Profiles
  "Mod Profilleri, İçe Aktarma & Kayıt Geçmişi":
    "模组配置方案、导入与保存历史",
  "Profilleri yönetin, RimPy XML veya RimWorld Save (.rws) içe aktarın ya da eski kayıtlara dönün.":
    "管理配置方案、导入 RimPy XML 或 RimWorld 存档 (.rws)，或恢复到之前的模组列表。",
  "Profilleri kapat": "关闭配置方案",
  "Profiller & İçe Aktar": "配置方案与导入",
  "Kayıt Geçmişi (Diff)": "保存历史 (Diff)",
  "Yeni Profil Kaydet": "保存新配置方案",
  "Mevcut aktif liste:": "当前已启用列表：",
  "mod": "个模组",
  "Profil adı (örn. Ortaçağ 1.6, Combat Extended)":
    "配置方案名称（例如：中世纪 1.6、Combat Extended）",
  "Açıklama (isteğe bağlı)": "说明（可选）",
  "Mevcut Listeyi Profil Olarak Kaydet": "将当前列表保存为配置方案",
  "Kayıtlı Profiller ({0})": "已保存的配置方案（{0}）",
  "Henüz kayıtlı profil yok. Yukarıdan mevcut mod listenizi profil olarak kaydedebilirsiniz.":
    "尚无已保存的配置方案。您可以在上方将当前模组列表保存为配置方案。",
  "Seçili": "已选中",
  "Güncellendi: {0}": "更新时间：{0}",
  "Yükle": "加载",
  "Bu profili mevcut aktif mod listesiyle güncelle":
    "使用当前已启用的模组列表更新此配置方案",
  "Üzerine Kaydet": "覆盖保存",
  "Profili sil": "删除配置方案",
  "{0} profilini sil": "删除配置方案 {0}",
  "İçe & Dışa Aktarma (XML / Save .rws)": "导入与导出 (XML / 存档 .rws)",
  "RimPy / XML İçe Aktar": "导入 RimPy / XML",
  "Save (.rws) Dosyasından Çek": "从存档 (.rws) 读取",
  "XML Dışa Aktar": "导出 XML",
  "Metin Kopyala": "复制为文本",
  "İçe aktarılan listede kurulu olmayan {0} mod bulundu":
    "导入的列表中有 {0} 个模组尚未安装",
  "Eksik Modları İndir ({0})": "下载缺失模组（{0}）",
  "Eksik mod özetini kapat": "关闭缺失模组摘要",
  "Workshop ID yok": "无 Workshop ID",
  "ModsConfig.xml Kayıt Geçmişi ({0})": "ModsConfig.xml 保存历史（{0}）",
  "Her kaydetmede otomatik anlık görüntü alınır. Mevcut listenle farkını inceleyip tek tıkla dönebilirsin.":
    "每次保存时都会自动创建快照。您可以对比其与当前列表的差异，并一键恢复。",
  "Henüz kayıt geçmişi yok. Mod listeni kaydettiğinde (Ctrl+S) anlık görüntüler burada görünecek.":
    "尚无保存历史。保存模组列表 (Ctrl+S) 后，快照将显示在此处。",
  "+{0} eklenir": "+{0} 项将添加",
  "-{0} çıkarılır": "-{0} 项将移除",
  "Mevcut liste ile aynı": "与当前列表相同",
  "Geçmiş liste yüklendi ({0} mod). Kaydetmek için Ctrl+S.":
    "已加载历史列表（{0} 个模组）。按 Ctrl+S 保存。",
  "Bu Listeye Dön": "恢复到此列表",
  "Bu geçmiş kaydını sil": "删除此历史记录",
  "Geçmiş kaydını sil": "删除历史记录",
  "Bu anlık görüntü şu anki aktif mod listenle aynı modları içeriyor.":
    "此快照包含与当前已启用列表完全相同的模组。",
  "Geri Dönünce Eklenecek ({0})": "恢复时将添加（{0}）",
  "Geri Dönünce Çıkarılacak ({0})": "恢复时将移除（{0}）",

  // Settings
  "RimWorld Oyun Klasörü": "RimWorld 游戏文件夹",
  "C:\\Program Files\\Epic Games\\RimWorld veya Steam\\...\\RimWorld":
    "C:\\Program Files\\Epic Games\\RimWorld 或 Steam\\...\\RimWorld",
  "Yerel Modlar Klasörü (Mods)": "本地模组文件夹 (Mods)",
  "Oyun klasörünü seçtiğinizde otomatik doldurulur (<Oyun>/Mods)":
    "选择游戏文件夹时自动填充 (<游戏目录>/Mods)",
  "Yapılandırma Klasörü (ModsConfig.xml)": "配置文件夹 (ModsConfig.xml)",
  "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config":
    "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config",
  "Steam Workshop Klasörü (294100) — İsteğe Bağlı (Steam)":
    "Steam Workshop 文件夹 (294100) — 可选 (Steam)",
  "Epic / GOG kullanıyorsanız boş bırakabilirsiniz":
    "如果使用 Epic / GOG，可留空",
  "RimWorld klasör yolları otomatik algılandı.":
    "已自动检测到 RimWorld 文件夹路径。",
  "Klasör yolları algılanamadı.": "无法自动检测文件夹路径。",
  "Mods ve Config yolları otomatik dolduruldu.":
    "已自动填充 Mods 和 Config 文件夹路径。",
  "Klasör seçilemedi: {0}": "无法选择文件夹：{0}",
  "SteamCMD dosyası seçilemedi: {0}": "无法选择 SteamCMD 文件：{0}",
  "Topluluk kuralları güncellendi ({0} kural).":
    "社区规则已更新（共 {0} 条规则）。",
  "Kurallar güncellenemedi: {0}": "无法更新规则：{0}",
  "Ayarlar kaydedilemedi: {0}": "无法保存设置：{0}",
  "İsteğe Bağlı": "可选",
  "Ayarlanmadı": "未设置",
  "Mevcut": "已找到",
  "Bulunamadı": "未找到",
  "Kontrol ediliyor...": "正在检查...",
  "RimRust Ayarları": "RimRust 设置",
  "Oyun klasörlerini, SteamCMD yolunu ve sıralama seçeneklerini yapılandırın.":
    "配置游戏文件夹、SteamCMD 路径和排序选项。",
  "Ayarları kapat": "关闭设置",
  "Dil": "语言",
  "Arayüz Dili": "界面语言",
  "Seçtiğin anda uygulanır ve kaydedilir.": "选择后立即生效并保存。",
  "Sistem Dili": "跟随系统语言",
  "Klasör Yolları": "文件夹路径",
  "Algılanıyor...": "正在检测...",
  "Otomatik Algıla": "自动检测",
  "Sadece {0}'nü seçmen yeterli; Yerel Modlar ({1}) ve {2} klasörleri otomatik doldurulur. Epic Games / GOG kullanıyorsan Steam Workshop alanını boş bırakabilirsin.":
    "只需选择{0}即可，本地模组（{1}）和 {2} 文件夹会自动填充。如果使用 Epic Games / GOG，可将 Steam Workshop 一栏留空。",
  "SteamCMD (İsteğe Bağlı)": "SteamCMD（可选）",
  "Otomatik bulunamadı": "未自动检测到",
  "Algılanan yol:": "检测到的路径：",
  "Bilgisayarınızda zaten kurulu bir {0} varsa aşağıdan seçebilir veya Workshop panelinden tek tıkla kurabilirsiniz.":
    "如果电脑上已安装 {0}，可在下方选择其路径，也可以在 Workshop 面板中一键安装。",
  "Örn. C:\\steamcmd\\steamcmd.exe (boşsa otomatik algılanır)":
    "例如：C:\\steamcmd\\steamcmd.exe（留空则自动检测）",
  "Özel yolu temizle": "清除自定义路径",
  "Topluluk Sıralama Kuralları": "社区排序规则",
  "Sıralamada Topluluk Kurallarını Kullan": "排序时使用社区规则",
  "Modların kendi About.xml kurallarına ek olarak RimSort/RimPy topluluk sıralama veritabanını uygular.":
    "在各模组自身的 About.xml 规则基础上，额外应用 RimSort/RimPy 社区排序数据库。",
  "{0} kural yüklü": "已加载 {0} 条规则",
  "Yerel kural veritabanı henüz indirilmedi":
    "尚未下载本地规则数据库",
  "Son güncelleme: {0}": "上次更新：{0}",
  "Güncelleniyor...": "正在更新...",
  "Kuralları Güncelle": "更新规则",
  "Kendi özel yükleme sırası kurallarınızı ({0} / {1}) yönetin.":
    "管理您自己的加载顺序规则（{0} / {1}）。",
  "Özel Sıralama Kurallarını Yönet": "管理自定义排序规则",
  "Oyun Başlatma Ayarları": "游戏启动设置",
  "Steam üzerinden başlat ({0})": "通过 Steam 启动（{0}）",
  "Epic Games / GOG için kapalı bırakın; RimWorld yürütülebilir dosyası doğrudan başlatılır.":
    "Epic Games / GOG 用户请保持关闭，此时将直接启动 RimWorld 可执行文件。",
  "Başlatma Argümanları (boşlukla ayrılmış)":
    "启动参数（以空格分隔）",
  "Uygulama Güncellemesi (RimRust v{0})": "应用更新 (RimRust v{0})",
  "Güncel": "已是最新",
  "v{0} mevcut": "v{0} 可用",
  "Denetleniyor...": "正在检查...",
  "Yüklü sürüm:": "已安装版本：",
  "Yeni sürüm hazır:": "可用新版本：",
  "Güncelleme Denetle": "检查更新",
  "Kuruluyor ve yeniden başlatılıyor...": "正在安装并重启...",
  "Güncelleme indiriliyor...": "正在下载更新...",
  "Yeniden Başlatılıyor...": "正在重启...",
  "İndiriliyor...": "正在下载...",
  "İndir ve Yeniden Başlat": "下载并重启",
  "Güncelleme sırasında ayarların, profillerin, kayıt geçmişin ve mod yedeklerin eksiksiz korunur.":
    "更新期间，您的设置、配置方案、保存历史和模组备份都将完整保留。",
  "Kaydet ve Yeniden Tara": "保存并重新扫描",

  // Tools
  "Config dosyaları taranamadı: {0}": "无法扫描配置文件：{0}",
  "todds başarıyla kuruldu.": "todds 安装成功。",
  "todds kurulamadı: {0}": "无法安装 todds：{0}",
  "todds başlatılamadı: {0}": "无法启动 todds：{0}",
  "DDS temizleme başlatılamadı: {0}": "无法启动 DDS 清理：{0}",
  "todds işlemi iptal edildi.": "todds 任务已取消。",
  "İptal edilemedi: {0}": "无法取消：{0}",
  "{0} config dosyası silindi.": "已删除 {0} 个配置文件。",
  "Config dosyaları silinemedi: {0}": "无法删除配置文件：{0}",
  "Dosya açılamadı: {0}": "无法打开文件：{0}",
  "RimRust Bakım & Performans Araçları": "RimRust 维护与性能工具",
  "DDS doku optimizasyonu ile açılışı hızlandırın veya artık mod ayar dosyalarını temizleyin.":
    "使用 DDS 贴图优化加快游戏启动速度，或清理残留的模组配置文件。",
  "Araçları kapat": "关闭工具",
  "DDS Doku Optimizasyonu (todds)": "DDS 贴图优化 (todds)",
  "Artık Config Temizleyici (Mod_*.xml)": "残留配置清理器 (Mod_*.xml)",
  "RimWorld her açılışta PNG mod dokularını CPU'da sıkıştırır. {0} ile dokuları bir kez {1} formatına çevirerek ({2} modu ile birlikte) oyun açılışını %50–70 hızlandırabilirsin.":
    "RimWorld 每次启动时都会使用 CPU 压缩 PNG 模组贴图。使用 {0} 将贴图一次性转换为 {1} 格式（配合 {2} 模组），可将游戏启动速度提升 50%–70%。",
  "todds Durumu": "todds 状态",
  "todds Hazır": "todds 已就绪",
  "todds Kurulu Değil": "未安装 todds",
  "Kuruluyor...": "正在安装...",
  "todds Kur": "安装 todds",
  "Kapsam": "范围",
  "Aktif Modlar": "已启用模组",
  "Tüm Modlar": "全部模组",
  "Kalite Profili": "质量预设",
  "Yüksek (BC7)": "高 (BC7)",
  "Dengeli (BC3)": "均衡 (BC3)",
  "Hızlı (BC1)": "快速 (BC1)",
  "DDS'ye Dönüştür": "转换为 DDS",
  "DDS Dosyalarını Temizle (Geri Al)": "清除 DDS 文件（撤销）",
  "Canlı Çıktı": "实时输出",
  "Çalışıyor...": "正在运行...",
  "Tamamlandı": "已完成",
  "todds çıktısı işlem başlatıldığında burada canlı olarak görünecek...":
    "任务开始后，todds 的实时输出将显示在此处...",
  "Toplam:": "总计：",
  "Yetim (Kurulu Değil):": "孤立项（未安装）：",
  "Yetim (Kurulu Değil)": "孤立项（未安装）",
  "Tüm Yetimleri Seç ({0})": "全选孤立项（{0}）",
  "Seçimi Temizle": "清除选择",
  "Emin misin? ({0} sil)": "确定删除吗？（删除 {0} 项）",
  "Seçilenleri Sil ({0})": "删除所选（{0}）",
  "Yetimler ({0})": "孤立项（{0}）",
  "Eşleşenler ({0})": "已匹配（{0}）",
  "Dosya veya mod adı ara...": "搜索文件名或模组名...",
  "Config klasörü taranıyor...": "正在扫描配置文件夹...",
  "Artık (yetim) mod config dosyası bulunmadı.":
    "未发现残留（孤立）的模组配置文件。",
  "Bu filtreyle eşleşen Mod_*.xml dosyası yok.":
    "没有符合此筛选条件的 Mod_*.xml 文件。",
  "Klasörde göster: {0}": "在文件夹中显示：{0}",
  "{0} dosyasını klasörde göster": "在文件夹中显示 {0}",

  // User rules
  "Şundan Sonra Yükle (loadAfter)": "晚于其加载 (loadAfter)",
  "Sonra Yükle": "晚于加载",
  "Şundan Önce Yükle (loadBefore)": "早于其加载 (loadBefore)",
  "Önce Yükle": "早于加载",
  "En Üste Sabitle (loadTop)": "置顶加载 (loadTop)",
  "En Üstte": "置顶",
  "En Alta Sabitle (loadBottom)": "置底加载 (loadBottom)",
  "En Altta": "置底",
  "Özel Sıralama Kuralları": "自定义排序规则",
  "Otomatik sıralamada her zaman uygulanacak kişisel yükleme kuralları tanımlayın.":
    "定义每次自动排序时都会应用的个人加载顺序规则。",
  "Yeni Kural Ekle": "添加新规则",
  "Kaynak Mod": "源模组",
  "Mod seçin...": "选择模组...",
  "Kural Türü": "规则类型",
  "Hedef Mod": "目标模组",
  "Hedef mod seçin...": "选择目标模组...",
  "Not (isteğe bağlı — örn. yama çakışması nedeniyle)":
    "备注（可选 — 例如：由于补丁冲突）",
  "Kural Ekle": "添加规则",
  "Kayıtlı Kurallar ({0})": "已保存的规则（{0}）",
  "Henüz özel sıralama kuralı tanımlanmadı. Yukarıdan veya herhangi bir moda sağ tıklayıp “Özel Sıralama Kuralı...” seçerek ekleyebilirsiniz.":
    "尚未定义自定义排序规则。您可以在上方添加，或右键点击任意模组并选择“自定义排序规则...”。",
  "Kuralı sil": "删除规则",

  // Action sidebar
  "Liste": "列表",
  "ModsConfig.xml dosyasına kaydet (Ctrl+S)": "保存到 ModsConfig.xml (Ctrl+S)",
  "Kaydediliyor": "正在保存",
  "Kaydet": "保存",
  "Bağımlılıklar + Topluluk Kuralları ile otomatik sırala":
    "按前置依赖 + 社区规则自动排序",
  "Sadece mod About.xml kuralları ile otomatik sırala":
    "仅按模组 About.xml 规则自动排序",
  "Sırala": "排序",
  "Mod klasörlerini yeniden tara": "重新扫描模组文件夹",
  "Son kaydedilen ModsConfig.xml durumuna geri dön":
    "恢复到上次保存的 ModsConfig.xml 状态",
  "Geri Yükle": "还原",
  "Yalnızca Core ve resmi DLC'leri aktif bırak":
    "仅保留 Core 和官方 DLC 为启用状态",
  "Araçlar": "工具",
  "Mod Profilleri ve RimPy XML İçe/Dışa Aktarma":
    "模组配置方案与 RimPy XML 导入/导出",
  "Profiller": "配置方案",
  "Log İncele": "查看日志",
  "DDS Doku Optimizasyonu (todds) ve Artık Config Temizleyici":
    "DDS 贴图优化 (todds) 与残留配置清理器",
  "RimWorld'ü başlat": "启动 RimWorld",
  "Başlatılıyor...": "正在启动...",
  "Oyunu Başlat": "启动游戏",

  // Issues drawer
  "Kurulu Değil": "未安装",
  "Eksik Bağımlılık": "缺少前置依赖",
  "Uyumsuz Mod": "不兼容模组",
  "Sürüm Uyumsuz": "版本不匹配",
  "Sıralama Hatası": "加载顺序错误",
  "Çift PackageId": "重复的 packageId",
  "Bağımlılık Döngüsü": "循环依赖",
  "Doğrulama sorunları paneli": "验证问题面板",
  "Doğrulama & Sıralama Sorunları": "验证与加载顺序问题",
  "Kurulu olmayan modları aktif listeden çıkar":
    "从已启用列表中移除未安装的模组",
  "Kurulu Olmayanları Çıkar ({0})": "移除未安装项（{0}）",
  "Tüm Eksikleri İndir ({0})": "下载全部缺失项（{0}）",
  "Sorunlar panelini kapat": "关闭问题面板",
  "Aktif mod listesinde bu kategoride sorun bulunmadı.":
    "已启用模组列表中没有此类问题。",
  "SteamCMD ile indir (#{0})": "使用 SteamCMD 下载 (#{0})",
  "İndir (SteamCMD)": "下载 (SteamCMD)",
  "Sıralama Uyarısı": "排序警告",

  // Context menu
  "Kopyalandı: {0}": "已复制：{0}",
  "{0} işlemleri": "{0} 的操作",
  "Mod Klasörünü Aç": "打开模组文件夹",
  "Steam Workshop'ta Aç": "在 Steam Workshop 中打开",
  "packageId Kopyala": "复制 packageId",
  "Workshop'ta TR Çeviri Ara": "在 Workshop 搜索土耳其语翻译",
  "Özel Sıralama Kuralı...": "自定义排序规则...",
  "Mod Ayar Dosyaları (Config)": "模组配置文件 (Config)",
  "Renk Etiketi Ata": "设置颜色标签",
  "Renk etiketini temizle": "清除颜色标签",
  "Altın (Çekirdek)": "金色（核心）",
  "Zümrüt (İçerik)": "翠绿（内容）",
  "Mavi (Arayüz / QoL)": "蓝色（界面 / QoL）",
  "Mor (Kütüphane)": "紫色（前置库）",
  "Kırmızı (Dikkat)": "红色（注意）",
  "Turuncu (Test)": "橙色（测试）",

  // Mod details and rows
  "Mod seçilmedi": "未选择模组",
  "Detaylarını, bağımlılıklarını ve önizlemesini görmek için listeden bir mod seçin.":
    "从列表中选择一个模组以查看其详情、前置依赖和预览图。",
  "Eksik": "缺失",
  "Renk etiketi": "颜色标签",
  "Geliştirici:": "作者：",
  "Bilinmiyor": "未知",
  "Mod klasörünü aç": "打开模组文件夹",
  "Steam Workshop sayfasını aç": "打开 Steam Workshop 页面",
  "Steam Workshop'ta bu mod için Türkçe çeviri ara":
    "在 Steam Workshop 中搜索此模组的土耳其语翻译",
  "Kopyalamak için tıklayın": "点击复制",
  "Sürümler": "支持版本",
  "RimWorld v{0} sürümü listelenmiyor.": "未列出对 RimWorld v{0} 的支持。",
  "Uyarılar & Sorunlar": "警告与问题",
  "İndirme sayfasını aç": "打开下载页面",
  "Uyumsuz Modlar ({0})": "不兼容模组（{0}）",
  "Bu mod için açıklama bulunmuyor.": "此模组没有简介。",
  "Bu mod aktif listende ama kurulu değil. Kurunca aynı sırada yerini alır. Artık istemiyorsan Pasif Yap ile listeden çıkarabilirsin.":
    "此模组在您的已启用列表中，但尚未安装。安装后它将保留在当前位置。如果不再需要，可通过“禁用”将其从列表中移除。",
  "Sürüm uyumsuz (Desteklenen: {0})": "版本不匹配（支持：{0}）",
  "About.xml uyarısı: {0}": "About.xml 警告：{0}",

  // Mod lists
  "Kaynak filtresi": "来源筛选",
  "Resmi": "官方",
  "Yerel": "本地",
  "Sürüm uyumluluğu filtresi": "版本兼容性筛选",
  "Tüm Sürümler": "全部版本",
  "Uyumlu": "兼容",
  "Uyumsuz": "不兼容",
  "Renk filtresi: {0}": "颜色筛选：{0}",
  "Pasif Modlar": "未启用模组",
  "Buraya bırak → Pasif Yap": "拖放到此处 → 禁用",
  "Buraya bırak → Aktif Et": "拖放到此处 → 启用",
  "Pasif modlarda ara... (Ctrl+F)": "搜索未启用模组... (Ctrl+F)",
  "Pasif modlar listesi": "未启用模组列表",
  "Gösterilecek pasif mod yok.": "没有可显示的未启用模组。",
  "Seçili modları aktif et ({0})": "启用所选模组（{0}）",
  "Seçili modları aktif et": "启用所选模组",
  "Seçili modları pasif yap ({0})": "禁用所选模组（{0}）",
  "Seçili modları pasif yap": "禁用所选模组",
  "Aktif modu yukarı taşı": "上移已启用模组",
  "Aktif modu aşağı taşı": "下移已启用模组",
  "Aktif modlarda ara...": "搜索已启用模组...",
  "Aktif modlar listesi": "已启用模组列表",
  "Aktif mod yok. Çift tıklayarak veya sürükleyerek ekleyin.":
    "暂无已启用模组。双击或拖拽模组以添加。",
  "Filtreyle eşleşen aktif mod bulunamadı.": "没有符合筛选条件的已启用模组。",

  // Downloads
  "Sırada": "排队中",
  "İndiriliyor": "下载中",
  "Kuruluyor": "安装中",
  "İptal Edildi": "已取消",
  "İndirme Kuyruğu": "下载队列",
  "{0} aktif / {1}": "{0} 进行中 / 共 {1}",
  "Tamamlananları Temizle": "清除已完成",
  "SteamCMD Konsolu": "SteamCMD 控制台",
  "({0} satır)": "（{0} 行）",
  "SteamCMD çıktısı burada canlı olarak görüntülenecek...":
    "SteamCMD 输出将在此处实时显示...",
  "{0} konsol satırı panoya kopyalandı.":
    "已将 {0} 行控制台输出复制到剪贴板。",
  "Konsol çıktısı panoya kopyalanamadı.":
    "无法将控制台输出复制到剪贴板。",
  "İndirmeler & SteamCMD Konsolu": "下载与 SteamCMD 控制台",
  "Geçen süre": "已用时间",
  "tamamlandı": "已完成",
  "indiriliyor": "下载中",
  "sırada": "排队中",
  "hata": "失败",
  "Şu an kuruluyor:": "正在安装：",
  "Şu an indiriliyor:": "正在下载：",
  "SteamCMD hazırlanıyor...": "正在准备 SteamCMD...",
  "İndirme kuyruğu tamamlandı.": "下载队列已完成。",
  "Aktif & Sırada ({0})": "进行中与排队（{0}）",
  "Tamamlandı ({0})": "已完成（{0}）",
  "Hatalı ({0})": "失败（{0}）",
  "Kuyrukta ara...": "搜索队列...",
  "Aktif indirme yok": "没有正在进行的下载",
  "Steam Workshop veya Güncellemeler sekmesinden mod veya koleksiyon ekleyerek indirmeleri burada canlı takip edebilirsin.":
    "从 Steam Workshop 或“更新”标签页添加模组或合集后，可在此实时跟踪下载进度。",
  "Steam Workshop'a Git": "前往 Steam Workshop",
  "Güncellemeleri Gör": "查看更新",
  "Bu filtreyle eşleşen indirme kaydı yok.": "没有符合此筛选条件的下载记录。",
  "Yeni satır geldiğinde otomatik aşağı kaydır":
    "有新输出时自动滚动到底部",
  "Oto-Kaydır": "自动滚动",
  "Konsol çıktısını panoya kopyala": "将控制台输出复制到剪贴板",
  "Konsolu temizle": "清空控制台",
  "SteamCMD çıktısı indirme başladığında burada canlı olarak görüntülenecek...":
    "下载开始后，SteamCMD 的实时输出将显示在此处...",

  // Updates
  "Mevcut Sürüm": "当前版本",
  "Mod Güncellemeleri": "模组更新",
  "güncelleme mevcut": "个可用更新",
  "uyumlu": "兼容",
  "riskli / sürüm uyuşmuyor": "有风险 / 版本不匹配",
  "geri alınabilir yedek": "个可还原备份",
  "Güncellemeleri Denetle": "检查更新",
  "Yalnızca {0} uyumlu olarak işaretlenmiş modları güvenle günceller":
    "仅安全更新已标记为兼容 {0} 的模组",
  "Uyumluları Güncelle ({0})": "更新兼容项（{0}）",
  "Dikkat: Mevcut RimWorld sürüm etiketi olmayan veya belirsiz modları da günceller.":
    "注意：此操作还会更新缺少当前 RimWorld 版本标签或标签不明确的模组。",
  "Tümünü Güncelle ({0})": "全部更新（{0}）",
  "Güncelleme Olanlar ({0})": "有更新（{0}）",
  "{0} Uyumlu ({1})": "兼容 {0}（{1}）",
  "Riskli / Uyumsuz ({0})": "有风险 / 不兼容（{0}）",
  "Yedeği Olanlar / Geri Al ({0})": "有备份 / 还原（{0}）",
  "Mod adı, packageId veya ID ara...": "搜索模组名、packageId 或 ID...",
  "{0} indirme işlemi tamamlandı.": "{0} 项下载已完成。",
  "({0} aktif / {1} toplam)": "（{0} 进行中 / 共 {1}）",
  "İndirmeler & Konsolu Gör": "查看下载与控制台",
  "Güncellemeleri kontrol etmeye hazır": "已准备好检查更新",
  "SteamCMD ile indirilen modlarınızın güncel olup olmadığını ve {0} sürümüyle uyumluluğunu tek tıkla denetleyin.":
    "一键检查通过 SteamCMD 下载的模组是否为最新版本以及是否兼容 {0}。",
  "Tüm takip edilen modlar güncel!": "所有跟踪的模组均已是最新版本！",
  "Bu filtreyle eşleşen mod bulunamadı.": "没有符合此筛选条件的模组。",
  "Tüm takip edilen modları göster ({0})": "显示所有跟踪的模组（{0}）",
  "Steam Workshop sekmesinde aç": "在 Steam Workshop 标签页中打开",
  "Yerel:": "本地：",
  "Etiket yok": "无标签",
  "Yerel: {0}": "本地：{0}",
  "Yedek: {0}": "备份：{0}",
  "{0} Uyumlu": "兼容 {0}",
  "{0} Etiketi Yok (Riskli)": "无 {0} 标签（有风险）",
  "Sürüm Etiketi Belirsiz": "版本标签不明确",
  "Sırada...": "排队中...",
  "Güncelle": "更新",
  "Yine de Güncelle": "仍然更新",
  "Güncelleme öncesi yedeği geri yükle": "还原更新前的备份",
  "Geri Yükleniyor...": "正在还原...",
  "Eski Sürüme Dön": "还原旧版本",
  "Her güncellemeden önce mevcut mod klasörünün otomatik yedeği alınır; bir güncelleme kaydını bozarsa “Eski Sürüme Dön” ile tek tıkla geri yükleyebilirsin.":
    "每次更新前都会自动备份当前模组文件夹；如果更新导致存档损坏，可通过“还原旧版本”一键恢复。",

  // Workshop catalog
  "{0}B": "{0}K",
  "Workshop ID kopyalandı: #{0}": "已复制 Workshop ID：#{0}",
  "Limitsiz RimWorld Mod Kataloğu (45.000+ Mod)":
    "无限制 RimWorld 模组目录（45,000+ 个模组）",
  "Steam'e giriş yapmadan ve 429 hız sınırına takılmadan tüm RimWorld Workshop modlarını milisaniyeler içinde ara ve SteamCMD ile tek tıkla indir. (~6 MB tek seferlik önbellek indirilir.)":
    "无需登录 Steam，也不受 429 限流影响，毫秒级检索全部 RimWorld Workshop 模组，并通过 SteamCMD 一键下载。（首次需下载约 6 MB 缓存。）",
  "Katalog İndiriliyor...": "正在下载目录...",
  "Kataloğu İndir ve Başlat": "下载目录并启动",
  "Veya Web Tarayıcı Moduna Geç": "或切换到网页浏览器模式",
  "45.000+ modda anında ara... (ad, yapımcı, packageId, Turkish)":
    "在 45,000+ 个模组中即时搜索...（名称、作者、packageId）",
  "Sürüm filtresi": "版本筛选",
  "Kategori filtresi": "分类筛选",
  "Çeviri": "翻译",
  "Senaryo": "剧本",
  "Aranıyor...": "正在搜索...",
  "{0} sonuç": "{0} 条结果",
  "Kataloğu Güncelle ({0} mod • Son güncelleme: {1})":
    "更新目录（{0} 个模组 • 上次更新：{1}）",
  "Kataloğu Güncelle": "更新目录",
  "Sonuç bulunamadı": "未找到结果",
  "Farklı bir anahtar kelime deneyin veya sürüm/kategori filtresini “Tümü” yapın.":
    "请尝试其他关键词，或将版本/分类筛选设为“全部”。",
  "{0} Workshop bağımlılığı": "{0} 个 Workshop 前置依赖",
  "{0} — Yeniden İndir": "{0} — 重新下载",
  "{0} — Kuyruğa Ekle": "{0} — 加入队列",
  "{0} indir": "下载 {0}",
  "Daha Fazla Yükle ({0} / {1})": "加载更多（{0} / {1}）",
  "Önizleme için mod seç": "选择模组以预览",
  "Soldaki listeden herhangi bir moda tıklayarak kapak görselini, bağımlılıklarını ve açıklamasını anında görüntüle.":
    "点击左侧列表中的任意模组，即可即时查看其封面图、前置依赖和简介。",
  "Detaylar yükleniyor...": "正在加载详情...",
  "Yapımcı: {0}": "作者：{0}",
  "Workshop ID kopyala": "复制 Workshop ID",
  "Yeniden İndir": "重新下载",
  "Kuyruğa Ekle": "加入队列",
  "+ {0} Bağımlılıkla Ekle": "+ 连同 {0} 个前置依赖一起添加",
  "Yorumlar ve tartışmalar için Web Tarayıcı modunda aç":
    "在网页浏览器模式中打开以查看评论和讨论",
  "Web'de Aç": "在网页中打开",
  "{0} abone": "{0} 订阅",
  "Sürümler:": "支持版本：",
  "DLC Kurulu": "DLC 已安装",
  "Resmi DLC": "官方 DLC",
  "İndir": "下载",
  "Açıklama yükleniyor...": "正在加载简介...",
  "Bu mod için Steam Workshop açıklaması bulunamadı.":
    "未找到此模组的 Steam Workshop 简介。",

  // Workshop browser
  "Pencere kapatıldığında Steam Workshop görünümü devam edecek.":
    "关闭窗口后将恢复显示 Steam Workshop 视图。",
  "Steam Workshop yükleniyor...": "正在加载 Steam Workshop...",
  "İndiriliyor:": "正在下载：",
  "Workshop görünüm modu": "Workshop 视图模式",
  "Katalog (Limitsiz)": "目录（无限制）",
  "Web Tarayıcı": "网页浏览器",
  "Geri": "后退",
  "Workshop tarayıcısında geri git": "在 Workshop 浏览器中后退",
  "İleri": "前进",
  "Workshop tarayıcısında ileri git": "在 Workshop 浏览器中前进",
  "Sayfayı Yenile": "刷新页面",
  "Workshop sayfasını yenile": "刷新 Workshop 页面",
  "RimWorld Workshop Ana Sayfa": "RimWorld Workshop 主页",
  "RimWorld Workshop ana sayfasına dön": "返回 RimWorld Workshop 主页",
  "SteamCMD kurulu": "SteamCMD 已安装",
  "SteamCMD Hazır": "SteamCMD 已就绪",
  "SteamCMD'yi indir ve otomatik kur": "自动下载并安装 SteamCMD",
  "SteamCMD Kur": "安装 SteamCMD",
  "Workshop URL, Mod ID veya Koleksiyon ID yapıştırıp Enter'a basın...":
    "粘贴 Workshop 链接、模组 ID 或合集 ID 并按回车...",
  "Koleksiyon": "合集",
  "Workshop Öğesi #{0}": "Workshop 项目 #{0}",
  "Steam 429 alsa bile zengin API önizlemesini katalogda aç":
    "即使 Steam 返回 429，也可在目录中打开完整预览",
  "Detay / Katalogda Gör": "详情 / 在目录中查看",
  "Tüm Koleksiyonu Ekle": "添加整个合集",

  // File dialogs
  "Beklenmeyen bir hata oluştu.": "发生了意外错误。",
  "RimPy / RimSort / ModsConfig XML Seç": "选择 RimPy / RimSort / ModsConfig XML",
  "XML Mod Listesi": "XML 模组列表",
  "Mod Listesini XML Olarak Kaydet": "将模组列表保存为 XML",
  "Player.log Dosyası Seç": "选择 Player.log 文件",
  "Log Dosyaları": "日志文件",
  "Mevcut SteamCMD Çalıştırılabilir Dosyasını Seç":
    "选择现有的 SteamCMD 可执行文件",
  "RimWorld Save (.rws) Seç": "选择 RimWorld 存档 (.rws)",
  "İndirilebilir yeni bir güncelleme bulunamadı.":
    "没有可供下载的新更新。",

  // App update
  "Yeni RimRust sürümü mevcut: v{0}": "发现新版本 RimRust：v{0}",
  "RimRust güncel (v{0}).": "RimRust 已是最新版本 (v{0})。",
  "Güncelleme denetlenemedi: {0}": "无法检查更新：{0}",
  "Güncelleme kurulamadı: {0}": "无法安装更新：{0}",

  // Download messages
  "RimWorld Mod Kataloğu indiriliyor (~6 MB)...":
    "正在下载 RimWorld 模组目录（约 6 MB）...",
  "Katalog hazır ({0} mod).": "目录已就绪（{0} 个模组）。",
  "Katalog güncellenemedi: {0}": "无法更新目录：{0}",
  "Workshop indirme işlemi tamamlandı. Mod listesi yenileniyor...":
    "Workshop 下载已完成，正在刷新模组列表...",
  "SteamCMD indiriliyor ve kuruluyor...": "正在下载并安装 SteamCMD...",
  "SteamCMD başarıyla kuruldu.": "SteamCMD 安装成功。",
  "SteamCMD kurulumu başarısız: {0}": "SteamCMD 安装失败：{0}",
  "Koleksiyonda indirilebilir öğe bulunamadı.":
    "该合集中没有可下载的项目。",
  "{0}: {1} mod kuyruğa ekleniyor...": "{0}：正在将 {1} 个模组加入队列...",
  "Koleksiyon #{0}": "合集 #{0}",
  "Koleksiyon çözümlenemedi: {0}": "无法解析合集：{0}",
  "Workshop öğesi çözümlenemedi: {0}": "无法解析 Workshop 项目：{0}",
  "Sırada bekleniyor...": "正在排队等待...",
  "İndirme başlatılamadı: {0}": "无法开始下载：{0}",
  "Kullanıcı tarafından iptal edildi.": "已由用户取消。",
  "İndirme kuyruğu iptal edildi.": "下载队列已取消。",
  "{0} mod için güncelleme mevcut.": "{0} 个模组有可用更新。",
  "Tüm takip edilen modlar güncel.": "所有跟踪的模组均已是最新。",
  "Güncelleme kontrolü başarısız: {0}": "检查更新失败：{0}",
  "\"{0}\" eski sürümüne geri yüklendi.": "“{0}”已还原为旧版本。",
  "Mod #{0} eski sürümüne geri yüklendi.": "模组 #{0} 已还原为旧版本。",
  "Geri yükleme başarısız: {0}": "还原失败：{0}",

  // Mod list messages
  "Resmi oyun paketleri (Core / DLC) silinemez.":
    "无法删除官方游戏包 (Core / DLC)。",
  "\"{0}\" silindi. Aktif listeden kaldırıldı (ModsConfig.xml için Ctrl+S).":
    "已删除“{0}”并将其从已启用列表中移除（按 Ctrl+S 保存 ModsConfig.xml）。",
  "\"{0}\" silindi.": "已删除“{0}”。",
  "Mod silinemedi: {0}": "无法删除模组：{0}",
  "{0} mod tarandı ({1} aktif).": "已扫描 {0} 个模组（{1} 个已启用）。",
  "{0} aktif mod kurulu değil.": "{0} 个已启用模组未安装。",
  "Kaydedilmemiş değişikliklerin korundu.": "已保留您未保存的更改。",
  "Tarama hatası: {0}": "扫描失败：{0}",
  "Zaten son kaydedilen mod listesi yüklü.":
    "当前已加载上次保存的模组列表。",
  "Son kaydedilen sıralama geri yüklendi.": "已还原上次保存的排序。",
  "Liste zaten yalnızca Core & resmi DLC'lerden oluşuyor.":
    "列表已仅包含 Core 和官方 DLC。",
  "Aktif liste temizlendi ({0} resmi paket bırakıldı).":
    "已清空已启用列表（保留 {0} 个官方包）。",
  "Aktif mod listesi temizlendi.": "已清空已启用模组列表。",
  "Sıralanacak yeterli aktif mod yok.": "已启用的模组数量不足，无需排序。",
  "Sıralama tamamlandı ({0} uyarı var).": "排序完成（有 {0} 条警告）。",
  "Mod sırası otomatik olarak düzenlendi.": "已自动整理模组加载顺序。",
  "Mod sırası zaten optimal durumda.": "模组加载顺序已处于最佳状态。",
  "Sıralama hatası: {0}": "排序失败：{0}",
  "ModsConfig.xml kaydedildi ({0} aktif mod).":
    "ModsConfig.xml 已保存（{0} 个已启用模组）。",
  "ModsConfig.xml kaydedildi (Uyarı: Core aktif değil).":
    "ModsConfig.xml 已保存（警告：Core 未启用）。",
  "Kaydetme hatası: {0}": "保存失败：{0}",
  "Mod kurulu değil: {0}": "模组未安装：{0}",
  "{0} zaten aktif.": "{0} 已经处于启用状态。",
  "{0} aktif edildi.": "已启用 {0}。",

  // Profile messages
  "Profiller yüklenemedi: {0}": "无法加载配置方案：{0}",
  "\"{0}\" profili güncellendi ({1} mod).":
    "配置方案“{0}”已更新（{1} 个模组）。",
  "\"{0}\" profili kaydedildi ({1} mod).":
    "配置方案“{0}”已保存（{1} 个模组）。",
  "Profil kaydedilemedi: {0}": "无法保存配置方案：{0}",
  "\"{0}\" profili silindi.": "配置方案“{0}”已删除。",
  "Profil silindi.": "配置方案已删除。",
  "Profil silinemedi: {0}": "无法删除配置方案：{0}",
  "\"{0}\" yüklendi ({1} aktif, {2} kurulu değil).":
    "已加载“{0}”（{1} 个已启用，{2} 个未安装）。",
  "\"{0}\" profili yüklendi ({1} mod).":
    "已加载配置方案“{0}”（{1} 个模组）。",
  "{0} içe aktarıldı ({1} aktif, {2} eksik mod).":
    "已导入 {0}（{1} 个已启用，{2} 个缺失模组）。",
  "{0} listesi içe aktarıldı ({1} aktif mod).":
    "已导入 {0} 列表（{1} 个已启用模组）。",
  "İçe aktarma hatası: {0}": "导入失败：{0}",
  "Save (.rws) mod listesi yüklendi ({0} aktif, {1} eksik mod).":
    "已从存档 (.rws) 加载模组列表（{0} 个已启用，{1} 个缺失模组）。",
  "Save (.rws) mod listesi yüklendi ({0} aktif mod).":
    "已从存档 (.rws) 加载模组列表（{0} 个已启用模组）。",
  "Save dosyası okunamadı: {0}": "无法读取存档文件：{0}",
  "Mod listesi XML olarak dışa aktarıldı ({0} mod).":
    "已将模组列表导出为 XML（{0} 个模组）。",
  "Dışa aktarma hatası: {0}": "导出失败：{0}",
  "Mod listesi Markdown olarak panoya kopyalandı ({0} mod).":
    "已将模组列表以 Markdown 格式复制到剪贴板（{0} 个模组）。",
  "Mod listesi metin olarak panoya kopyalandı ({0} mod).":
    "已将模组列表以文本格式复制到剪贴板（{0} 个模组）。",
  "Kopyalama hatası: {0}": "复制失败：{0}",
  "RimWorld başlatılıyor...": "正在启动 RimWorld...",
  "Oyun başlatılamadı: {0}": "无法启动游戏：{0}",
  "Log analiz edilemedi: {0}": "无法分析日志：{0}",
  "Kayıt geçmişi yüklenemedi: {0}": "无法加载保存历史：{0}",
  "Geçmiş kaydı silindi.": "历史记录已删除。",
  "Geçmiş kaydı silinemedi: {0}": "无法删除历史记录：{0}",
  "Özel sıralama kuralları yüklenemedi: {0}":
    "无法加载自定义排序规则：{0}",
  "Özel sıralama kuralı eklendi.": "已添加自定义排序规则。",
  "Kural eklenemedi: {0}": "无法添加规则：{0}",
  "Özel sıralama kuralı silindi.": "已删除自定义排序规则。",
  "Kural silinemedi: {0}": "无法删除规则：{0}",

  // Relative times
  "Hiç güncellenmedi": "从未更新",
  "Az önce": "刚刚",
  "{0} dk önce": "{0} 分钟前",
  "{0} sa önce": "{0} 小时前",
  "{0} gün önce": "{0} 天前",
};
