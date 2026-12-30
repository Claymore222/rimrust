import type { MessageKey } from ".";

/** Brazilian Portuguese texts, keyed by the Turkish text used in the code. See `formatMessage` for `{0}`. */
export const ptBR: Record<MessageKey, string> = {
  // Shared
  "Kapat": "Fechar",
  "İptal": "Cancelar",
  "İptal Et": "Cancelar",
  "Temizle": "Limpar",
  "Yenile": "Atualizar",
  "Seç": "Procurar",
  "Kopyala": "Copiar",
  "Ekle": "Adicionar",
  "Aç": "Abrir",
  "Hata": "Erro",
  "Hazır": "Pronto",
  "Kurulu": "Instalado",
  "Aktif": "Ativo",
  "Pasif": "Inativo",
  "Aktif Et": "Ativar",
  "Pasif Yap": "Desativar",
  "Tümü": "Todos",
  "Tümü ({0})": "Todos ({0})",
  "Hatalar ({0})": "Erros ({0})",
  "Uyarılar ({0})": "Avisos ({0})",
  "Aramayı temizle": "Limpar pesquisa",
  "{0} mod": "{0} {0|mod|mods}",
  "Açıklama": "Descrição",
  "Bağımlılıklar ({0})": "Dependências ({0})",
  "Kaydediliyor...": "Salvando...",
  "Klasör açılamadı: {0}": "Não foi possível abrir a pasta: {0}",
  "Bağlantı açılamadı: {0}": "Não foi possível abrir o link: {0}",
  "Panoya kopyalanamadı.": "Não foi possível copiar para a área de transferência.",
  "Önizleme görseli yok": "Sem imagem de pré-visualização",
  "{0} önizleme": "Pré-visualização de {0}",
  "Belirtilmemiş": "Não especificado",

  // Status bar
  "Toplam": "Total",
  "Kaydedilmedi": "Não salvo",
  "Taranıyor...": "Verificando...",
  "Sıralanıyor...": "Ordenando...",
  "Bildirimi kapat": "Dispensar notificação",
  "Topluluk Sıralama Kurallarını yönetmek için tıklayın":
    "Clique para gerenciar as regras de ordenação da comunidade",
  "Kurallar Kapalı": "Regras Desativadas",
  "Kurallar: {0}": "Regras: {0}",
  "Kural Yok": "Sem Regras",

  // Top bar
  "RimWorld Sürümü: {0}": "Versão do RimWorld: {0}",
  "Ana sekmeler": "Abas principais",
  "Mod Yöneticisi": "Gerenciador de Mods",
  "Güncellemeler": "Atualizações",
  "İndirmeler": "Downloads",
  "Varsayılan Liste": "Lista Padrão",
  "Hızlı profil seçici": "Seletor rápido de perfil",
  "Kayıtlı Profiller": "Perfis Salvos",
  "Henüz kayıtlı profil yok.": "Nenhum perfil salvo ainda.",
  "Profilleri Yönet...": "Gerenciar Perfis...",
  "Oyun veya Config klasörü eksik. Ayarlamak için tıklayın.":
    "A pasta do jogo ou de Config está ausente. Clique para configurar.",
  "Yol Ayarla": "Definir Caminhos",
  "Geri Al (Ctrl+Z)": "Desfazer (Ctrl+Z)",
  "Geri Al": "Desfazer",
  "Yinele (Ctrl+Y)": "Refazer (Ctrl+Y)",
  "Yinele": "Refazer",
  "Doğrulama Sorunlarını Göster / Gizle": "Mostrar / Ocultar Problemas de Validação",
  "{0|Sorun|Sorun}": "{0|Problema|Problemas}",
  "Sorun Yok": "Sem Problemas",
  "RimRust v{0} indirilebilir — yüklemek için tıklayın":
    "RimRust v{0} disponível — clique para instalar",
  "v{0} Hazır": "v{0} Pronto",
  "Ayarlar": "Configurações",

  // Delete mod
  "Modu Sil": "Excluir Mod",
  "Modu Sil...": "Excluir Mod...",
  "Silinecek Klasör": "Pasta a Excluir",
  "Bu mod Steam Workshop klasöründe ({0}). Steam aboneliğin devam ediyorsa Steam istemcisi modu tekrar indirebilir; kalıcı kaldırmak için Steam'den abonelikten çıkman gerekir.":
    "Este mod está na pasta do Steam Workshop ({0}). Se você ainda estiver inscrito, o cliente Steam poderá baixá-lo novamente; para removê-lo de vez, cancele a inscrição no Steam.",
  "Bu modun klasörü ({0}) ve varsa SteamCMD önbelleği kalıcı olarak silinecek. Bu işlem geri alınamaz.":
    "A pasta deste mod ({0}) e seu cache do SteamCMD, se houver, serão excluídos permanentemente. Esta ação não pode ser desfeita.",
  "Workshop'ta Aç": "Abrir no Workshop",
  "Siliniyor...": "Excluindo...",
  "Yine de Klasörü Sil": "Excluir Pasta Mesmo Assim",
  "Kalıcı Olarak Sil": "Excluir Permanentemente",

  // Log analyzer
  "Player.log Hata Analizcisi": "Analisador de Erros do Player.log",
  "Player.log yolu aranıyor...": "Procurando Player.log...",
  "Farklı Log Seç": "Escolher Outro Log",
  "Log analizcisini kapat": "Fechar analisador de log",
  "{0} satır": "{0} {0|linha|linhas}",
  "Hata, stack trace veya mod ara...": "Pesquisar erros, stack traces ou mods...",
  "Player.log analiz ediliyor...": "Analisando Player.log...",
  "Player.log dosyası bulunamadı": "Arquivo Player.log não encontrado",
  "RimWorld henüz çalıştırılmamış olabilir veya yapılandırma yolu farklı bir klasörde olabilir. “Farklı Log Seç” ile manuel dosya seçebilirsiniz.":
    "O RimWorld pode ainda não ter sido executado ou a configuração pode estar em outra pasta. Use “Escolher Outro Log” para selecionar o arquivo manualmente.",
  "Arama filtresiyle eşleşen log kaydı bulunamadı.":
    "Nenhum registro de log corresponde à sua pesquisa.",
  "Bu kategoride hata veya uyarı bulunmadı.":
    "Nenhum erro ou aviso nesta categoria.",
  "Modu incele: {0}": "Ver mod: {0}",

  // Profiles
  "Mod Profilleri, İçe Aktarma & Kayıt Geçmişi":
    "Perfis de Mods, Importação e Histórico de Salvamentos",
  "Profilleri yönetin, RimPy XML veya RimWorld Save (.rws) içe aktarın ya da eski kayıtlara dönün.":
    "Gerencie perfis, importe um XML do RimPy ou um save do RimWorld (.rws) ou volte a listas anteriores.",
  "Profilleri kapat": "Fechar perfis",
  "Profiller & İçe Aktar": "Perfis e Importação",
  "Kayıt Geçmişi (Diff)": "Histórico de Salvamentos (Diff)",
  "Yeni Profil Kaydet": "Salvar Novo Perfil",
  "Mevcut aktif liste:": "Lista ativa atual:",
  "mod": "mods",
  "Profil adı (örn. Ortaçağ 1.6, Combat Extended)":
    "Nome do perfil (ex.: Medieval 1.6, Combat Extended)",
  "Açıklama (isteğe bağlı)": "Descrição (opcional)",
  "Mevcut Listeyi Profil Olarak Kaydet": "Salvar Lista Atual como Perfil",
  "Kayıtlı Profiller ({0})": "Perfis Salvos ({0})",
  "Henüz kayıtlı profil yok. Yukarıdan mevcut mod listenizi profil olarak kaydedebilirsiniz.":
    "Nenhum perfil salvo ainda. Você pode salvar sua lista atual de mods como um perfil acima.",
  "Seçili": "Selecionado",
  "Güncellendi: {0}": "Atualizado: {0}",
  "Yükle": "Carregar",
  "Bu profili mevcut aktif mod listesiyle güncelle":
    "Atualizar este perfil com a lista de mods ativa atual",
  "Üzerine Kaydet": "Sobrescrever",
  "Profili sil": "Excluir perfil",
  "{0} profilini sil": "Excluir o perfil {0}",
  "İçe & Dışa Aktarma (XML / Save .rws)": "Importar e Exportar (XML / Save .rws)",
  "RimPy / XML İçe Aktar": "Importar RimPy / XML",
  "Save (.rws) Dosyasından Çek": "Importar de Save (.rws)",
  "XML Dışa Aktar": "Exportar XML",
  "Metin Kopyala": "Copiar como Texto",
  "İçe aktarılan listede kurulu olmayan {0} mod bulundu":
    "{0} {0|mod|mods} da lista importada não {0|está instalado|estão instalados}",
  "Eksik Modları İndir ({0})": "Baixar Mods Ausentes ({0})",
  "Eksik mod özetini kapat": "Fechar resumo de mods ausentes",
  "Workshop ID yok": "Sem ID do Workshop",
  "ModsConfig.xml Kayıt Geçmişi ({0})": "Histórico de Salvamentos do ModsConfig.xml ({0})",
  "Her kaydetmede otomatik anlık görüntü alınır. Mevcut listenle farkını inceleyip tek tıkla dönebilirsin.":
    "Uma captura é salva automaticamente a cada salvamento. Compare as diferenças com sua lista atual e restaure com um clique.",
  "Henüz kayıt geçmişi yok. Mod listeni kaydettiğinde (Ctrl+S) anlık görüntüler burada görünecek.":
    "Nenhum histórico de salvamentos ainda. As capturas aparecerão aqui quando você salvar sua lista de mods (Ctrl+S).",
  "+{0} eklenir": "+{0} {0|adicionado|adicionados}",
  "-{0} çıkarılır": "-{0} {0|removido|removidos}",
  "Mevcut liste ile aynı": "Igual à lista atual",
  "Geçmiş liste yüklendi ({0} mod). Kaydetmek için Ctrl+S.":
    "Lista anterior carregada ({0} {0|mod|mods}). Pressione Ctrl+S para salvar.",
  "Bu Listeye Dön": "Voltar para Esta Lista",
  "Bu geçmiş kaydını sil": "Excluir este registro do histórico",
  "Geçmiş kaydını sil": "Excluir registro do histórico",
  "Bu anlık görüntü şu anki aktif mod listenle aynı modları içeriyor.":
    "Esta captura contém os mesmos mods da sua lista ativa atual.",
  "Geri Dönünce Eklenecek ({0})": "Serão Adicionados ({0})",
  "Geri Dönünce Çıkarılacak ({0})": "Serão Removidos ({0})",

  // Settings
  "RimWorld Oyun Klasörü": "Pasta do Jogo RimWorld",
  "C:\\Program Files\\Epic Games\\RimWorld veya Steam\\...\\RimWorld":
    "C:\\Program Files\\Epic Games\\RimWorld ou Steam\\...\\RimWorld",
  "Yerel Modlar Klasörü (Mods)": "Pasta de Mods Locais (Mods)",
  "Oyun klasörünü seçtiğinizde otomatik doldurulur (<Oyun>/Mods)":
    "Preenchido automaticamente ao escolher a pasta do jogo (<Jogo>/Mods)",
  "Yapılandırma Klasörü (ModsConfig.xml)": "Pasta de Configuração (ModsConfig.xml)",
  "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config":
    "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config",
  "Steam Workshop Klasörü (294100) — İsteğe Bağlı (Steam)":
    "Pasta do Steam Workshop (294100) — Opcional (Steam)",
  "Epic / GOG kullanıyorsanız boş bırakabilirsiniz":
    "Você pode deixar em branco se usar Epic / GOG",
  "RimWorld klasör yolları otomatik algılandı.":
    "Pastas do RimWorld detectadas automaticamente.",
  "Klasör yolları algılanamadı.": "Não foi possível detectar as pastas.",
  "Mods ve Config yolları otomatik dolduruldu.":
    "As pastas Mods e Config foram preenchidas automaticamente.",
  "Klasör seçilemedi: {0}": "Não foi possível selecionar a pasta: {0}",
  "SteamCMD dosyası seçilemedi: {0}": "Não foi possível selecionar o arquivo do SteamCMD: {0}",
  "Topluluk kuralları güncellendi ({0} kural).":
    "Regras da comunidade atualizadas ({0} {0|regra|regras}).",
  "Kurallar güncellenemedi: {0}": "Não foi possível atualizar as regras: {0}",
  "Ayarlar kaydedilemedi: {0}": "Não foi possível salvar as configurações: {0}",
  "İsteğe Bağlı": "Opcional",
  "Ayarlanmadı": "Não Definido",
  "Mevcut": "Encontrado",
  "Bulunamadı": "Não Encontrado",
  "Kontrol ediliyor...": "Verificando...",
  "RimRust Ayarları": "Configurações do RimRust",
  "Oyun klasörlerini, SteamCMD yolunu ve sıralama seçeneklerini yapılandırın.":
    "Configure as pastas do jogo, o caminho do SteamCMD e as opções de ordenação.",
  "Ayarları kapat": "Fechar configurações",
  "Dil": "Idioma",
  "Arayüz Dili": "Idioma da Interface",
  "Seçtiğin anda uygulanır ve kaydedilir.": "Aplicado e salvo assim que você escolher.",
  "Sistem Dili": "Idioma do Sistema",
  "Klasör Yolları": "Pastas",
  "Algılanıyor...": "Detectando...",
  "Otomatik Algıla": "Detectar Automaticamente",
  "Sadece {0}'nü seçmen yeterli; Yerel Modlar ({1}) ve {2} klasörleri otomatik doldurulur. Epic Games / GOG kullanıyorsan Steam Workshop alanını boş bırakabilirsin.":
    "Basta selecionar a {0}; as pastas de Mods Locais ({1}) e {2} são preenchidas automaticamente. Se você usa Epic Games / GOG, pode deixar o campo Steam Workshop em branco.",
  "SteamCMD (İsteğe Bağlı)": "SteamCMD (Opcional)",
  "Otomatik bulunamadı": "Não detectado",
  "Algılanan yol:": "Caminho detectado:",
  "Bilgisayarınızda zaten kurulu bir {0} varsa aşağıdan seçebilir veya Workshop panelinden tek tıkla kurabilirsiniz.":
    "Se você já tiver o {0} instalado no computador, selecione-o abaixo. Você também pode instalá-lo com um clique no painel do Workshop.",
  "Örn. C:\\steamcmd\\steamcmd.exe (boşsa otomatik algılanır)":
    "Ex.: C:\\steamcmd\\steamcmd.exe (detectado se vazio)",
  "Özel yolu temizle": "Limpar caminho personalizado",
  "Topluluk Sıralama Kuralları": "Regras de Ordenação da Comunidade",
  "Sıralamada Topluluk Kurallarını Kullan": "Usar Regras da Comunidade ao Ordenar",
  "Modların kendi About.xml kurallarına ek olarak RimSort/RimPy topluluk sıralama veritabanını uygular.":
    "Aplica o banco de regras de ordenação da comunidade RimSort/RimPy além das regras do About.xml de cada mod.",
  "{0} kural yüklü": "{0} {0|regra carregada|regras carregadas}",
  "Yerel kural veritabanı henüz indirilmedi":
    "O banco de dados de regras ainda não foi baixado",
  "Son güncelleme: {0}": "Última atualização: {0}",
  "Güncelleniyor...": "Atualizando...",
  "Kuralları Güncelle": "Atualizar Regras",
  "Kendi özel yükleme sırası kurallarınızı ({0} / {1}) yönetin.":
    "Gerencie suas próprias regras de ordem de carregamento ({0} / {1}).",
  "Özel Sıralama Kurallarını Yönet": "Gerenciar Regras Personalizadas",
  "Oyun Başlatma Ayarları": "Configurações de Inicialização do Jogo",
  "Steam üzerinden başlat ({0})": "Iniciar pelo Steam ({0})",
  "Epic Games / GOG için kapalı bırakın; RimWorld yürütülebilir dosyası doğrudan başlatılır.":
    "Deixe desativado para Epic Games / GOG; o executável do RimWorld será iniciado diretamente.",
  "Başlatma Argümanları (boşlukla ayrılmış)":
    "Argumentos de Inicialização (separados por espaço)",
  "Uygulama Güncellemesi (RimRust v{0})": "Atualização do Aplicativo (RimRust v{0})",
  "Güncel": "Atualizado",
  "v{0} mevcut": "v{0} disponível",
  "Denetleniyor...": "Verificando...",
  "Yüklü sürüm:": "Versão instalada:",
  "Yeni sürüm hazır:": "Nova versão disponível:",
  "Güncelleme Denetle": "Verificar Atualizações",
  "Kuruluyor ve yeniden başlatılıyor...": "Instalando e reiniciando...",
  "Güncelleme indiriliyor...": "Baixando atualização...",
  "Yeniden Başlatılıyor...": "Reiniciando...",
  "İndiriliyor...": "Baixando...",
  "İndir ve Yeniden Başlat": "Baixar e Reiniciar",
  "Güncelleme sırasında ayarların, profillerin, kayıt geçmişin ve mod yedeklerin eksiksiz korunur.":
    "Suas configurações, perfis, histórico de salvamentos e backups de mods são preservados durante a atualização.",
  "Kaydet ve Yeniden Tara": "Salvar e Reexaminar",

  // Tools
  "Config dosyaları taranamadı: {0}": "Não foi possível verificar os arquivos de configuração: {0}",
  "todds başarıyla kuruldu.": "todds instalado com sucesso.",
  "todds kurulamadı: {0}": "Não foi possível instalar o todds: {0}",
  "todds başlatılamadı: {0}": "Não foi possível iniciar o todds: {0}",
  "DDS temizleme başlatılamadı: {0}": "Não foi possível iniciar a limpeza de DDS: {0}",
  "todds işlemi iptal edildi.": "O processo do todds foi cancelado.",
  "İptal edilemedi: {0}": "Não foi possível cancelar: {0}",
  "{0} config dosyası silindi.": "{0} {0|arquivo|arquivos} de configuração {0|excluído|excluídos}.",
  "Config dosyaları silinemedi: {0}": "Não foi possível excluir os arquivos de configuração: {0}",
  "Dosya açılamadı: {0}": "Não foi possível abrir o arquivo: {0}",
  "RimRust Bakım & Performans Araçları": "Ferramentas de Manutenção e Desempenho do RimRust",
  "DDS doku optimizasyonu ile açılışı hızlandırın veya artık mod ayar dosyalarını temizleyin.":
    "Acelere a inicialização com texturas DDS ou remova arquivos de configuração de mods residuais.",
  "Araçları kapat": "Fechar ferramentas",
  "DDS Doku Optimizasyonu (todds)": "Otimização de Texturas DDS (todds)",
  "Artık Config Temizleyici (Mod_*.xml)": "Limpador de Configs Residuais (Mod_*.xml)",
  "RimWorld her açılışta PNG mod dokularını CPU'da sıkıştırır. {0} ile dokuları bir kez {1} formatına çevirerek ({2} modu ile birlikte) oyun açılışını %50–70 hızlandırabilirsin.":
    "O RimWorld comprime texturas PNG de mods na CPU a cada inicialização. Converta-as uma vez para {1} com o {0} (junto com o mod {2}) para deixar o carregamento do jogo 50–70% mais rápido.",
  "todds Durumu": "Status do todds",
  "todds Hazır": "todds Pronto",
  "todds Kurulu Değil": "todds Não Instalado",
  "Kuruluyor...": "Instalando...",
  "todds Kur": "Instalar todds",
  "Kapsam": "Escopo",
  "Aktif Modlar": "Mods Ativos",
  "Tüm Modlar": "Todos os Mods",
  "Kalite Profili": "Perfil de Qualidade",
  "Yüksek (BC7)": "Alta (BC7)",
  "Dengeli (BC3)": "Equilibrada (BC3)",
  "Hızlı (BC1)": "Rápida (BC1)",
  "DDS'ye Dönüştür": "Converter para DDS",
  "DDS Dosyalarını Temizle (Geri Al)": "Remover Arquivos DDS (Desfazer)",
  "Canlı Çıktı": "Saída em Tempo Real",
  "Çalışıyor...": "Executando...",
  "Tamamlandı": "Concluído",
  "todds çıktısı işlem başlatıldığında burada canlı olarak görünecek...":
    "A saída do todds aparecerá aqui em tempo real quando o processo começar...",
  "Toplam:": "Total:",
  "Yetim (Kurulu Değil):": "Órfãos (Não Instalados):",
  "Yetim (Kurulu Değil)": "Órfão (Não Instalado)",
  "Tüm Yetimleri Seç ({0})": "Selecionar Todos os Órfãos ({0})",
  "Seçimi Temizle": "Limpar Seleção",
  "Emin misin? ({0} sil)": "Tem certeza? (Excluir {0})",
  "Seçilenleri Sil ({0})": "Excluir Selecionados ({0})",
  "Yetimler ({0})": "Órfãos ({0})",
  "Eşleşenler ({0})": "Correspondentes ({0})",
  "Dosya veya mod adı ara...": "Pesquisar por arquivo ou nome do mod...",
  "Config klasörü taranıyor...": "Verificando a pasta Config...",
  "Artık (yetim) mod config dosyası bulunmadı.":
    "Nenhum arquivo de configuração residual (órfão) encontrado.",
  "Bu filtreyle eşleşen Mod_*.xml dosyası yok.":
    "Nenhum arquivo Mod_*.xml corresponde a este filtro.",
  "Klasörde göster: {0}": "Mostrar na pasta: {0}",
  "{0} dosyasını klasörde göster": "Mostrar {0} na pasta",

  // User rules
  "Şundan Sonra Yükle (loadAfter)": "Carregar Depois de (loadAfter)",
  "Sonra Yükle": "Carregar Depois",
  "Şundan Önce Yükle (loadBefore)": "Carregar Antes de (loadBefore)",
  "Önce Yükle": "Carregar Antes",
  "En Üste Sabitle (loadTop)": "Fixar no Topo (loadTop)",
  "En Üstte": "Topo",
  "En Alta Sabitle (loadBottom)": "Fixar no Final (loadBottom)",
  "En Altta": "Final",
  "Özel Sıralama Kuralları": "Regras Personalizadas de Ordenação",
  "Otomatik sıralamada her zaman uygulanacak kişisel yükleme kuralları tanımlayın.":
    "Defina regras pessoais de ordem de carregamento aplicadas em toda ordenação automática.",
  "Yeni Kural Ekle": "Adicionar Nova Regra",
  "Kaynak Mod": "Mod de Origem",
  "Mod seçin...": "Selecione um mod...",
  "Kural Türü": "Tipo de Regra",
  "Hedef Mod": "Mod de Destino",
  "Hedef mod seçin...": "Selecione um mod de destino...",
  "Not (isteğe bağlı — örn. yama çakışması nedeniyle)":
    "Observação (opcional — ex.: devido a conflito de patch)",
  "Kural Ekle": "Adicionar Regra",
  "Kayıtlı Kurallar ({0})": "Regras Salvas ({0})",
  "Henüz özel sıralama kuralı tanımlanmadı. Yukarıdan veya herhangi bir moda sağ tıklayıp “Özel Sıralama Kuralı...” seçerek ekleyebilirsiniz.":
    "Nenhuma regra personalizada ainda. Adicione uma acima ou clique com o botão direito em qualquer mod e escolha “Regra de Ordenação Personalizada...”.",
  "Kuralı sil": "Excluir regra",

  // Action sidebar
  "Liste": "Lista",
  "ModsConfig.xml dosyasına kaydet (Ctrl+S)": "Salvar em ModsConfig.xml (Ctrl+S)",
  "Kaydediliyor": "Salvando",
  "Kaydet": "Salvar",
  "Bağımlılıklar + Topluluk Kuralları ile otomatik sırala":
    "Ordenar automaticamente por dependências + regras da comunidade",
  "Sadece mod About.xml kuralları ile otomatik sırala":
    "Ordenar automaticamente usando apenas as regras do About.xml",
  "Sırala": "Ordenar",
  "Mod klasörlerini yeniden tara": "Reexaminar pastas de mods",
  "Son kaydedilen ModsConfig.xml durumuna geri dön":
    "Restaurar o último ModsConfig.xml salvo",
  "Geri Yükle": "Restaurar",
  "Yalnızca Core ve resmi DLC'leri aktif bırak":
    "Manter apenas o Core e as DLCs oficiais ativos",
  "Araçlar": "Ferramentas",
  "Mod Profilleri ve RimPy XML İçe/Dışa Aktarma":
    "Perfis de Mods e Importação/Exportação de XML do RimPy",
  "Profiller": "Perfis",
  "Log İncele": "Ver Log",
  "DDS Doku Optimizasyonu (todds) ve Artık Config Temizleyici":
    "Otimização de Texturas DDS (todds) e Limpador de Configs Residuais",
  "RimWorld'ü başlat": "Iniciar RimWorld",
  "Başlatılıyor...": "Iniciando...",
  "Oyunu Başlat": "Iniciar Jogo",

  // Issues drawer
  "Kurulu Değil": "Não Instalado",
  "Eksik Bağımlılık": "Dependência Ausente",
  "Uyumsuz Mod": "Mod Incompatível",
  "Sürüm Uyumsuz": "Versão Incompatível",
  "Sıralama Hatası": "Ordem de Carregamento Incorreta",
  "Çift PackageId": "PackageId Duplicado",
  "Bağımlılık Döngüsü": "Ciclo de Dependências",
  "Doğrulama sorunları paneli": "Painel de problemas de validação",
  "Doğrulama & Sıralama Sorunları": "Problemas de Validação e Ordenação",
  "Kurulu olmayan modları aktif listeden çıkar":
    "Remover da lista ativa os mods que não estão instalados",
  "Kurulu Olmayanları Çıkar ({0})": "Remover Não Instalados ({0})",
  "Tüm Eksikleri İndir ({0})": "Baixar Todos os Ausentes ({0})",
  "Sorunlar panelini kapat": "Fechar painel de problemas",
  "Aktif mod listesinde bu kategoride sorun bulunmadı.":
    "Nenhum problema desta categoria na lista de mods ativa.",
  "SteamCMD ile indir (#{0})": "Baixar com SteamCMD (#{0})",
  "İndir (SteamCMD)": "Baixar (SteamCMD)",
  "Sıralama Uyarısı": "Aviso de Ordenação",

  // Context menu
  "Kopyalandı: {0}": "Copiado: {0}",
  "{0} işlemleri": "Ações para {0}",
  "Mod Klasörünü Aç": "Abrir Pasta do Mod",
  "Steam Workshop'ta Aç": "Abrir no Steam Workshop",
  "packageId Kopyala": "Copiar packageId",
  "Workshop'ta TR Çeviri Ara": "Buscar Tradução em Turco no Workshop",
  "Özel Sıralama Kuralı...": "Regra de Ordenação Personalizada...",
  "Mod Ayar Dosyaları (Config)": "Arquivos de Configuração do Mod",
  "Renk Etiketi Ata": "Definir Etiqueta de Cor",
  "Renk etiketini temizle": "Limpar etiqueta de cor",
  "Altın (Çekirdek)": "Dourado (Núcleo)",
  "Zümrüt (İçerik)": "Esmeralda (Conteúdo)",
  "Mavi (Arayüz / QoL)": "Azul (Interface / QoL)",
  "Mor (Kütüphane)": "Roxo (Biblioteca)",
  "Kırmızı (Dikkat)": "Vermelho (Atenção)",
  "Turuncu (Test)": "Laranja (Teste)",

  // Mod details and rows
  "Mod seçilmedi": "Nenhum mod selecionado",
  "Detaylarını, bağımlılıklarını ve önizlemesini görmek için listeden bir mod seçin.":
    "Selecione um mod da lista para ver detalhes, dependências e pré-visualização.",
  "Eksik": "Ausente",
  "Renk etiketi": "Etiqueta de cor",
  "Geliştirici:": "Autor:",
  "Bilinmiyor": "Desconhecido",
  "Mod klasörünü aç": "Abrir pasta do mod",
  "Steam Workshop sayfasını aç": "Abrir página do Steam Workshop",
  "Steam Workshop'ta bu mod için Türkçe çeviri ara":
    "Buscar tradução em turco deste mod no Steam Workshop",
  "Kopyalamak için tıklayın": "Clique para copiar",
  "Sürümler": "Versões",
  "RimWorld v{0} sürümü listelenmiyor.": "RimWorld v{0} não está listado.",
  "Uyarılar & Sorunlar": "Avisos e Problemas",
  "İndirme sayfasını aç": "Abrir página de download",
  "Uyumsuz Modlar ({0})": "Mods Incompatíveis ({0})",
  "Bu mod için açıklama bulunmuyor.": "Este mod não possui descrição.",
  "Bu mod aktif listende ama kurulu değil. Kurunca aynı sırada yerini alır. Artık istemiyorsan Pasif Yap ile listeden çıkarabilirsin.":
    "Este mod está na sua lista ativa, mas não está instalado. Assim que você o instalar, ele ocupará esta mesma posição. Se não o quiser mais, remova-o com Desativar.",
  "Sürüm uyumsuz (Desteklenen: {0})": "Versão incompatível (Suportadas: {0})",
  "About.xml uyarısı: {0}": "Aviso de About.xml: {0}",

  // Mod lists
  "Kaynak filtresi": "Filtro de origem",
  "Resmi": "Oficial",
  "Yerel": "Local",
  "Sürüm uyumluluğu filtresi": "Filtro de compatibilidade de versão",
  "Tüm Sürümler": "Todas as Versões",
  "Uyumlu": "Compatível",
  "Uyumsuz": "Incompatível",
  "Renk filtresi: {0}": "Filtro de cor: {0}",
  "Pasif Modlar": "Mods Inativos",
  "Buraya bırak → Pasif Yap": "Solte aqui → Desativar",
  "Buraya bırak → Aktif Et": "Solte aqui → Ativar",
  "Pasif modlarda ara... (Ctrl+F)": "Pesquisar mods inativos... (Ctrl+F)",
  "Pasif modlar listesi": "Lista de mods inativos",
  "Gösterilecek pasif mod yok.": "Nenhum mod inativo para mostrar.",
  "Seçili modları aktif et ({0})": "Ativar mods selecionados ({0})",
  "Seçili modları aktif et": "Ativar mods selecionados",
  "Seçili modları pasif yap ({0})": "Desativar mods selecionados ({0})",
  "Seçili modları pasif yap": "Desativar mods selecionados",
  "Aktif modu yukarı taşı": "Mover mod ativo para cima",
  "Aktif modu aşağı taşı": "Mover mod ativo para baixo",
  "Aktif modlarda ara...": "Pesquisar mods ativos...",
  "Aktif modlar listesi": "Lista de mods ativos",
  "Aktif mod yok. Çift tıklayarak veya sürükleyerek ekleyin.":
    "Nenhum mod ativo. Clique duas vezes ou arraste mods para adicioná-los.",
  "Filtreyle eşleşen aktif mod bulunamadı.": "Nenhum mod ativo corresponde ao filtro.",

  // Downloads
  "Sırada": "Na fila",
  "İndiriliyor": "Baixando",
  "Kuruluyor": "Instalando",
  "İptal Edildi": "Cancelado",
  "İndirme Kuyruğu": "Fila de Downloads",
  "{0} aktif / {1}": "{0} {0|ativo|ativos} / {1}",
  "Tamamlananları Temizle": "Limpar Concluídos",
  "SteamCMD Konsolu": "Console do SteamCMD",
  "({0} satır)": "({0} {0|linha|linhas})",
  "SteamCMD çıktısı burada canlı olarak görüntülenecek...":
    "A saída do SteamCMD será exibida aqui em tempo real...",
  "{0} konsol satırı panoya kopyalandı.":
    "{0} {0|linha|linhas} do console {0|copiada|copiadas} para a área de transferência.",
  "Konsol çıktısı panoya kopyalanamadı.":
    "Não foi possível copiar a saída do console para a área de transferência.",
  "İndirmeler & SteamCMD Konsolu": "Downloads e Console do SteamCMD",
  "Geçen süre": "Tempo decorrido",
  "tamamlandı": "concluído",
  "indiriliyor": "baixando",
  "sırada": "na fila",
  "hata": "erro",
  "Şu an kuruluyor:": "Instalando agora:",
  "Şu an indiriliyor:": "Baixando agora:",
  "SteamCMD hazırlanıyor...": "Preparando SteamCMD...",
  "İndirme kuyruğu tamamlandı.": "A fila de downloads foi concluída.",
  "Aktif & Sırada ({0})": "Ativos e na Fila ({0})",
  "Tamamlandı ({0})": "Concluídos ({0})",
  "Hatalı ({0})": "Com Erro ({0})",
  "Kuyrukta ara...": "Pesquisar na fila...",
  "Aktif indirme yok": "Nenhum download ativo",
  "Steam Workshop veya Güncellemeler sekmesinden mod veya koleksiyon ekleyerek indirmeleri burada canlı takip edebilirsin.":
    "Adicione mods ou coleções nas abas Steam Workshop ou Atualizações para acompanhar os downloads aqui em tempo real.",
  "Steam Workshop'a Git": "Ir para o Steam Workshop",
  "Güncellemeleri Gör": "Ver Atualizações",
  "Bu filtreyle eşleşen indirme kaydı yok.": "Nenhum download corresponde a este filtro.",
  "Yeni satır geldiğinde otomatik aşağı kaydır":
    "Rolar automaticamente para baixo quando chegarem novas linhas",
  "Oto-Kaydır": "Rolagem Automática",
  "Konsol çıktısını panoya kopyala": "Copiar saída do console para a área de transferência",
  "Konsolu temizle": "Limpar console",
  "SteamCMD çıktısı indirme başladığında burada canlı olarak görüntülenecek...":
    "A saída do SteamCMD será exibida aqui em tempo real assim que um download iniciar...",

  // Updates
  "Mevcut Sürüm": "Versão Atual",
  "Mod Güncellemeleri": "Atualizações de Mods",
  "güncelleme mevcut": "atualizações disponíveis",
  "uyumlu": "compatível",
  "riskli / sürüm uyuşmuyor": "arriscado / versão incompatível",
  "geri alınabilir yedek": "backups para restaurar",
  "Güncellemeleri Denetle": "Verificar Atualizações",
  "Yalnızca {0} uyumlu olarak işaretlenmiş modları güvenle günceller":
    "Atualiza com segurança apenas os mods marcados como compatíveis com {0}",
  "Uyumluları Güncelle ({0})": "Atualizar Compatíveis ({0})",
  "Dikkat: Mevcut RimWorld sürüm etiketi olmayan veya belirsiz modları da günceller.":
    "Atenção: também atualiza mods sem etiqueta para a versão atual do RimWorld ou com etiqueta incerta.",
  "Tümünü Güncelle ({0})": "Atualizar Todos ({0})",
  "Güncelleme Olanlar ({0})": "Com Atualização ({0})",
  "{0} Uyumlu ({1})": "Compatível com {0} ({1})",
  "Riskli / Uyumsuz ({0})": "Arriscados / Incompatíveis ({0})",
  "Yedeği Olanlar / Geri Al ({0})": "Com Backup / Restaurar ({0})",
  "Mod adı, packageId veya ID ara...": "Pesquisar nome do mod, packageId ou ID...",
  "{0} indirme işlemi tamamlandı.": "{0} {0|download concluído|downloads concluídos}.",
  "({0} aktif / {1} toplam)": "({0} {0|ativo|ativos} / {1} no total)",
  "İndirmeler & Konsolu Gör": "Ver Downloads e Console",
  "Güncellemeleri kontrol etmeye hazır": "Pronto para verificar atualizações",
  "SteamCMD ile indirilen modlarınızın güncel olup olmadığını ve {0} sürümüyle uyumluluğunu tek tıkla denetleyin.":
    "Verifique com um clique se os mods baixados via SteamCMD estão atualizados e compatíveis com {0}.",
  "Tüm takip edilen modlar güncel!": "Todos os mods monitorados estão atualizados!",
  "Bu filtreyle eşleşen mod bulunamadı.": "Nenhum mod corresponde a este filtro.",
  "Tüm takip edilen modları göster ({0})": "Mostrar todos os mods monitorados ({0})",
  "Steam Workshop sekmesinde aç": "Abrir na aba Steam Workshop",
  "Yerel:": "Local:",
  "Etiket yok": "Sem etiquetas",
  "Yerel: {0}": "Local: {0}",
  "Yedek: {0}": "Backup: {0}",
  "{0} Uyumlu": "Compatível com {0}",
  "{0} Etiketi Yok (Riskli)": "Sem Etiqueta {0} (Arriscado)",
  "Sürüm Etiketi Belirsiz": "Etiqueta de Versão Incerta",
  "Sırada...": "Na fila...",
  "Güncelle": "Atualizar",
  "Yine de Güncelle": "Atualizar Mesmo Assim",
  "Güncelleme öncesi yedeği geri yükle": "Restaurar o backup anterior à atualização",
  "Geri Yükleniyor...": "Restaurando...",
  "Eski Sürüme Dön": "Restaurar Versão Anterior",
  "Her güncellemeden önce mevcut mod klasörünün otomatik yedeği alınır; bir güncelleme kaydını bozarsa “Eski Sürüme Dön” ile tek tıkla geri yükleyebilirsin.":
    "Antes de cada atualização, é feito um backup automático da pasta atual do mod; se uma atualização quebrar seu save, restaure com um clique usando “Restaurar Versão Anterior”.",

  // Workshop catalog
  "{0}B": "{0}K",
  "Workshop ID kopyalandı: #{0}": "ID do Workshop copiado: #{0}",
  "Limitsiz RimWorld Mod Kataloğu (45.000+ Mod)":
    "Catálogo Ilimitado de Mods do RimWorld (45.000+ Mods)",
  "Steam'e giriş yapmadan ve 429 hız sınırına takılmadan tüm RimWorld Workshop modlarını milisaniyeler içinde ara ve SteamCMD ile tek tıkla indir. (~6 MB tek seferlik önbellek indirilir.)":
    "Pesquise todos os mods do RimWorld Workshop em milissegundos, sem fazer login no Steam e sem cair no limite de requisições 429, e baixe com um clique via SteamCMD. (Baixa um cache único de ~6 MB.)",
  "Katalog İndiriliyor...": "Baixando Catálogo...",
  "Kataloğu İndir ve Başlat": "Baixar Catálogo e Iniciar",
  "Veya Web Tarayıcı Moduna Geç": "Ou Mudar para o Modo Navegador Web",
  "45.000+ modda anında ara... (ad, yapımcı, packageId, Turkish)":
    "Pesquisar em 45.000+ mods... (nome, autor, packageId)",
  "Sürüm filtresi": "Filtro de versão",
  "Kategori filtresi": "Filtro de categoria",
  "Çeviri": "Tradução",
  "Senaryo": "Cenário",
  "Aranıyor...": "Pesquisando...",
  "{0} sonuç": "{0} {0|resultado|resultados}",
  "Kataloğu Güncelle ({0} mod • Son güncelleme: {1})":
    "Atualizar Catálogo ({0} mods • Última atualização: {1})",
  "Kataloğu Güncelle": "Atualizar Catálogo",
  "Sonuç bulunamadı": "Nenhum resultado encontrado",
  "Farklı bir anahtar kelime deneyin veya sürüm/kategori filtresini “Tümü” yapın.":
    "Tente outra palavra-chave ou defina o filtro de versão/categoria como “Todos”.",
  "{0} Workshop bağımlılığı": "{0} {0|dependência|dependências} do Workshop",
  "{0} — Yeniden İndir": "{0} — Baixar Novamente",
  "{0} — Kuyruğa Ekle": "{0} — Adicionar à Fila",
  "{0} indir": "Baixar {0}",
  "Daha Fazla Yükle ({0} / {1})": "Carregar Mais ({0} / {1})",
  "Önizleme için mod seç": "Selecione um mod para pré-visualizar",
  "Soldaki listeden herhangi bir moda tıklayarak kapak görselini, bağımlılıklarını ve açıklamasını anında görüntüle.":
    "Clique em qualquer mod na lista à esquerda para ver instantaneamente a imagem de capa, dependências e descrição.",
  "Detaylar yükleniyor...": "Carregando detalhes...",
  "Yapımcı: {0}": "Autor: {0}",
  "Workshop ID kopyala": "Copiar ID do Workshop",
  "Yeniden İndir": "Baixar Novamente",
  "Kuyruğa Ekle": "Adicionar à Fila",
  "+ {0} Bağımlılıkla Ekle": "+ Adicionar com {0} {0|Dependência|Dependências}",
  "Yorumlar ve tartışmalar için Web Tarayıcı modunda aç":
    "Abrir no modo Navegador Web para ver comentários e discussões",
  "Web'de Aç": "Abrir na Web",
  "{0} abone": "{0} inscritos",
  "Sürümler:": "Versões:",
  "DLC Kurulu": "DLC Instalada",
  "Resmi DLC": "DLC Oficial",
  "İndir": "Baixar",
  "Açıklama yükleniyor...": "Carregando descrição...",
  "Bu mod için Steam Workshop açıklaması bulunamadı.":
    "Nenhuma descrição do Steam Workshop foi encontrada para este mod.",

  // Workshop browser
  "Pencere kapatıldığında Steam Workshop görünümü devam edecek.":
    "A visualização do Steam Workshop será retomada quando você fechar a janela.",
  "Steam Workshop yükleniyor...": "Carregando Steam Workshop...",
  "İndiriliyor:": "Baixando:",
  "Workshop görünüm modu": "Modo de visualização do Workshop",
  "Katalog (Limitsiz)": "Catálogo (Ilimitado)",
  "Web Tarayıcı": "Navegador Web",
  "Geri": "Voltar",
  "Workshop tarayıcısında geri git": "Voltar no navegador do Workshop",
  "İleri": "Avançar",
  "Workshop tarayıcısında ileri git": "Avançar no navegador do Workshop",
  "Sayfayı Yenile": "Recarregar Página",
  "Workshop sayfasını yenile": "Recarregar a página do Workshop",
  "RimWorld Workshop Ana Sayfa": "Página Inicial do RimWorld Workshop",
  "RimWorld Workshop ana sayfasına dön": "Voltar à página inicial do RimWorld Workshop",
  "SteamCMD kurulu": "SteamCMD instalado",
  "SteamCMD Hazır": "SteamCMD Pronto",
  "SteamCMD'yi indir ve otomatik kur": "Baixar e instalar o SteamCMD automaticamente",
  "SteamCMD Kur": "Instalar SteamCMD",
  "Workshop URL, Mod ID veya Koleksiyon ID yapıştırıp Enter'a basın...":
    "Cole uma URL do Workshop, ID do mod ou ID da coleção e pressione Enter...",
  "Koleksiyon": "Coleção",
  "Workshop Öğesi #{0}": "Item do Workshop #{0}",
  "Steam 429 alsa bile zengin API önizlemesini katalogda aç":
    "Abrir a pré-visualização completa no catálogo mesmo se o Steam retornar 429",
  "Detay / Katalogda Gör": "Detalhes / Ver no Catálogo",
  "Tüm Koleksiyonu Ekle": "Adicionar Toda a Coleção",

  // File dialogs
  "Beklenmeyen bir hata oluştu.": "Ocorreu um erro inesperado.",
  "RimPy / RimSort / ModsConfig XML Seç": "Selecionar XML do RimPy / RimSort / ModsConfig",
  "XML Mod Listesi": "Lista de Mods XML",
  "Mod Listesini XML Olarak Kaydet": "Salvar Lista de Mods como XML",
  "Player.log Dosyası Seç": "Selecionar Arquivo Player.log",
  "Log Dosyaları": "Arquivos de Log",
  "Mevcut SteamCMD Çalıştırılabilir Dosyasını Seç":
    "Selecionar Executável do SteamCMD Existente",
  "RimWorld Save (.rws) Seç": "Selecionar Save do RimWorld (.rws)",
  "İndirilebilir yeni bir güncelleme bulunamadı.":
    "Nenhuma nova atualização disponível para download.",

  // App update
  "Yeni RimRust sürümü mevcut: v{0}": "Nova versão do RimRust disponível: v{0}",
  "RimRust güncel (v{0}).": "RimRust está atualizado (v{0}).",
  "Güncelleme denetlenemedi: {0}": "Não foi possível verificar atualizações: {0}",
  "Güncelleme kurulamadı: {0}": "Não foi possível instalar a atualização: {0}",

  // Download messages
  "RimWorld Mod Kataloğu indiriliyor (~6 MB)...":
    "Baixando o catálogo de mods do RimWorld (~6 MB)...",
  "Katalog hazır ({0} mod).": "Catálogo pronto ({0} mods).",
  "Katalog güncellenemedi: {0}": "Não foi possível atualizar o catálogo: {0}",
  "Workshop indirme işlemi tamamlandı. Mod listesi yenileniyor...":
    "Downloads do Workshop concluídos. Atualizando a lista de mods...",
  "SteamCMD indiriliyor ve kuruluyor...": "Baixando e instalando o SteamCMD...",
  "SteamCMD başarıyla kuruldu.": "SteamCMD instalado com sucesso.",
  "SteamCMD kurulumu başarısız: {0}": "Falha na instalação do SteamCMD: {0}",
  "Koleksiyonda indirilebilir öğe bulunamadı.":
    "Nenhum item disponível para download na coleção.",
  "{0}: {1} mod kuyruğa ekleniyor...": "{0}: adicionando {1} {1|mod|mods} à fila...",
  "Koleksiyon #{0}": "Coleção #{0}",
  "Koleksiyon çözümlenemedi: {0}": "Não foi possível ler a coleção: {0}",
  "Workshop öğesi çözümlenemedi: {0}": "Não foi possível ler o item do Workshop: {0}",
  "Sırada bekleniyor...": "Aguardando na fila...",
  "İndirme başlatılamadı: {0}": "Não foi possível iniciar o download: {0}",
  "Kullanıcı tarafından iptal edildi.": "Cancelado pelo usuário.",
  "İndirme kuyruğu iptal edildi.": "Fila de downloads cancelada.",
  "{0} mod için güncelleme mevcut.": "{0} {0|mod tem|mods têm} atualização disponível.",
  "Tüm takip edilen modlar güncel.": "Todos os mods monitorados estão atualizados.",
  "Güncelleme kontrolü başarısız: {0}": "Falha ao verificar atualizações: {0}",
  "\"{0}\" eski sürümüne geri yüklendi.": "\"{0}\" restaurado para a versão anterior.",
  "Mod #{0} eski sürümüne geri yüklendi.": "Mod #{0} restaurado para a versão anterior.",
  "Geri yükleme başarısız: {0}": "Falha ao restaurar: {0}",

  // Mod list messages
  "Resmi oyun paketleri (Core / DLC) silinemez.":
    "Pacotes oficiais do jogo (Core / DLC) não podem ser excluídos.",
  "\"{0}\" silindi. Aktif listeden kaldırıldı (ModsConfig.xml için Ctrl+S).":
    "\"{0}\" excluído e removido da lista ativa (Ctrl+S para salvar ModsConfig.xml).",
  "\"{0}\" silindi.": "\"{0}\" excluído.",
  "Mod silinemedi: {0}": "Não foi possível excluir o mod: {0}",
  "{0} mod tarandı ({1} aktif).": "{0} {0|mod encontrado|mods encontrados} ({1} {1|ativo|ativos}).",
  "{0} aktif mod kurulu değil.":
    "{0} {0|mod ativo não está instalado|mods ativos não estão instalados}.",
  "Kaydedilmemiş değişikliklerin korundu.": "Suas alterações não salvas foram mantidas.",
  "Tarama hatası: {0}": "Erro na verificação: {0}",
  "Zaten son kaydedilen mod listesi yüklü.":
    "A última lista de mods salva já está carregada.",
  "Son kaydedilen sıralama geri yüklendi.": "Última ordem salva restaurada.",
  "Liste zaten yalnızca Core & resmi DLC'lerden oluşuyor.":
    "A lista já contém apenas o Core e as DLCs oficiais.",
  "Aktif liste temizlendi ({0} resmi paket bırakıldı).":
    "Lista ativa limpa ({0} {0|pacote oficial mantido|pacotes oficiais mantidos}).",
  "Aktif mod listesi temizlendi.": "Lista de mods ativa limpa.",
  "Sıralanacak yeterli aktif mod yok.": "Não há mods ativos suficientes para ordenar.",
  "Sıralama tamamlandı ({0} uyarı var).":
    "Ordenação concluída ({0} {0|aviso|avisos}).",
  "Mod sırası otomatik olarak düzenlendi.": "Ordem dos mods organizada automaticamente.",
  "Mod sırası zaten optimal durumda.": "A ordem dos mods já está otimizada.",
  "Sıralama hatası: {0}": "Erro ao ordenar: {0}",
  "ModsConfig.xml kaydedildi ({0} aktif mod).":
    "ModsConfig.xml salvo ({0} {0|mod ativo|mods ativos}).",
  "ModsConfig.xml kaydedildi (Uyarı: Core aktif değil).":
    "ModsConfig.xml salvo (Aviso: Core não está ativo).",
  "Kaydetme hatası: {0}": "Erro ao salvar: {0}",
  "Mod kurulu değil: {0}": "Mod não instalado: {0}",
  "{0} zaten aktif.": "{0} já está ativo.",
  "{0} aktif edildi.": "{0} foi ativado.",

  // Profile messages
  "Profiller yüklenemedi: {0}": "Não foi possível carregar os perfis: {0}",
  "\"{0}\" profili güncellendi ({1} mod).":
    "Perfil \"{0}\" atualizado ({1} {1|mod|mods}).",
  "\"{0}\" profili kaydedildi ({1} mod).":
    "Perfil \"{0}\" salvo ({1} {1|mod|mods}).",
  "Profil kaydedilemedi: {0}": "Não foi possível salvar o perfil: {0}",
  "\"{0}\" profili silindi.": "Perfil \"{0}\" excluído.",
  "Profil silindi.": "Perfil excluído.",
  "Profil silinemedi: {0}": "Não foi possível excluir o perfil: {0}",
  "\"{0}\" yüklendi ({1} aktif, {2} kurulu değil).":
    "\"{0}\" carregado ({1} {1|ativo|ativos}, {2} não {2|instalado|instalados}).",
  "\"{0}\" profili yüklendi ({1} mod).":
    "Perfil \"{0}\" carregado ({1} {1|mod|mods}).",
  "{0} içe aktarıldı ({1} aktif, {2} eksik mod).":
    "{0} importado ({1} {1|ativo|ativos}, {2} {2|ausente|ausentes}).",
  "{0} listesi içe aktarıldı ({1} aktif mod).":
    "Lista {0} importada ({1} {1|mod ativo|mods ativos}).",
  "İçe aktarma hatası: {0}": "Erro ao importar: {0}",
  "Save (.rws) mod listesi yüklendi ({0} aktif, {1} eksik mod).":
    "Lista de mods do save (.rws) carregada ({0} {0|ativo|ativos}, {1} {1|ausente|ausentes}).",
  "Save (.rws) mod listesi yüklendi ({0} aktif mod).":
    "Lista de mods do save (.rws) carregada ({0} {0|mod ativo|mods ativos}).",
  "Save dosyası okunamadı: {0}": "Não foi possível ler o arquivo de save: {0}",
  "Mod listesi XML olarak dışa aktarıldı ({0} mod).":
    "Lista de mods exportada como XML ({0} {0|mod|mods}).",
  "Dışa aktarma hatası: {0}": "Erro ao exportar: {0}",
  "Mod listesi Markdown olarak panoya kopyalandı ({0} mod).":
    "Lista de mods copiada como Markdown ({0} {0|mod|mods}).",
  "Mod listesi metin olarak panoya kopyalandı ({0} mod).":
    "Lista de mods copiada como texto ({0} {0|mod|mods}).",
  "Kopyalama hatası: {0}": "Erro ao copiar: {0}",
  "RimWorld başlatılıyor...": "Iniciando RimWorld...",
  "Oyun başlatılamadı: {0}": "Não foi possível iniciar o jogo: {0}",
  "Log analiz edilemedi: {0}": "Não foi possível analisar o log: {0}",
  "Kayıt geçmişi yüklenemedi: {0}": "Não foi possível carregar o histórico de salvamentos: {0}",
  "Geçmiş kaydı silindi.": "Registro do histórico excluído.",
  "Geçmiş kaydı silinemedi: {0}": "Não foi possível excluir o registro do histórico: {0}",
  "Özel sıralama kuralları yüklenemedi: {0}":
    "Não foi possível carregar as regras personalizadas: {0}",
  "Özel sıralama kuralı eklendi.": "Regra personalizada adicionada.",
  "Kural eklenemedi: {0}": "Não foi possível adicionar a regra: {0}",
  "Özel sıralama kuralı silindi.": "Regra personalizada excluída.",
  "Kural silinemedi: {0}": "Não foi possível excluir a regra: {0}",

  // Relative times
  "Hiç güncellenmedi": "Nunca atualizado",
  "Az önce": "Agora mesmo",
  "{0} dk önce": "Há {0} min",
  "{0} sa önce": "Há {0} h",
  "{0} gün önce": "Há {0} {0|dia|dias}",
};
