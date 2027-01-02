import type { HomeSlideLabelKey } from "../home-slideshow";
import type { LocaleCode } from "./locales";

type PhotoCopy = {
  carousel: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
  gallery: string;
  illustrative: string;
  rolling: string;
  rollingLead: string;
  rollingCarousel: string;
  filterAll: string;
  filterTrades: string;
  filterCivil: string;
  filterGovernment: string;
  filterCommercial: string;
  filterProfessional: string;
  filterTraining: string;
  filterHealth: string;
};

function copy(
  carousel: string,
  previous: string,
  next: string,
  pause: string,
  play: string,
  gallery: string,
  illustrative: string,
  rolling: string,
  rollingLead: string,
  rollingCarousel: string,
  filterAll: string,
  filterTrades: string,
  filterCivil: string,
  filterGovernment: string,
  filterCommercial: string,
  filterProfessional: string,
  filterTraining: string,
  filterHealth: string,
): PhotoCopy {
  return {
    carousel,
    previous,
    next,
    pause,
    play,
    gallery,
    illustrative,
    rolling,
    rollingLead,
    rollingCarousel,
    filterAll,
    filterTrades,
    filterCivil,
    filterGovernment,
    filterCommercial,
    filterProfessional,
    filterTraining,
    filterHealth,
  };
}

export const HOME_PHOTO_COPY: Record<LocaleCode, PhotoCopy> = {
  en: copy("Featured services", "Previous photo", "Next photo", "Pause slideshow", "Play slideshow", "More services for your home and business", "Illustrative images", "Work across every category", "Trades, civil works, public works, commercial services, professions, training, and care.", "Rolling photo slideshow of Ubertradies categories", "All", "Trades", "Civil works", "Government", "Commercial", "Professional", "Training", "Health"),
  es: copy("Servicios destacados", "Foto anterior", "Foto siguiente", "Pausar presentación", "Reproducir presentación", "Más servicios para tu hogar y tu negocio", "Imágenes ilustrativas", "Trabajo en cada categoría", "Oficios, obra civil, obras públicas, servicios comerciales, profesiones, formación y cuidados.", "Presentación fotográfica continua de las categorías de Ubertradies", "Todas", "Oficios", "Obra civil", "Gobierno", "Comercial", "Profesional", "Formación", "Salud"),
  fr: copy("Services à la une", "Photo précédente", "Photo suivante", "Mettre le diaporama en pause", "Lancer le diaporama", "D’autres services pour votre maison et votre entreprise", "Images d’illustration", "Des travaux dans chaque catégorie", "Métiers, génie civil, travaux publics, services commerciaux, professions, formation et soins.", "Diaporama photo défilant des catégories Ubertradies", "Toutes", "Métiers", "Génie civil", "Collectivités", "Commercial", "Professionnel", "Formation", "Santé"),
  de: copy("Ausgewählte Dienstleistungen", "Vorheriges Foto", "Nächstes Foto", "Diashow pausieren", "Diashow starten", "Weitere Dienstleistungen für Ihr Zuhause und Ihr Unternehmen", "Symbolbilder", "Arbeit in jeder Kategorie", "Handwerk, Tiefbau, öffentliche Arbeiten, gewerbliche Dienste, Berufe, Ausbildung und Pflege.", "Laufende Fotodiashow der Ubertradies-Kategorien", "Alle", "Handwerk", "Tiefbau", "Öffentlich", "Gewerbe", "Fachberufe", "Ausbildung", "Gesundheit"),
  pt: copy("Serviços em destaque", "Foto anterior", "Próxima foto", "Pausar apresentação", "Reproduzir apresentação", "Mais serviços para sua casa e sua empresa", "Imagens ilustrativas", "Trabalho em todas as categorias", "Ofícios, obras civis, obras públicas, serviços comerciais, profissões, formação e cuidados.", "Apresentação fotográfica contínua das categorias da Ubertradies", "Todas", "Ofícios", "Obras civis", "Governo", "Comercial", "Profissional", "Formação", "Saúde"),
  it: copy("Servizi in evidenza", "Foto precedente", "Foto successiva", "Metti in pausa la presentazione", "Avvia la presentazione", "Altri servizi per la tua casa e la tua attività", "Immagini illustrative", "Lavoro in ogni categoria", "Mestieri, opere civili, lavori pubblici, servizi commerciali, professioni, formazione e assistenza.", "Presentazione fotografica scorrevole delle categorie Ubertradies", "Tutte", "Mestieri", "Opere civili", "Pubblico", "Commerciale", "Professionale", "Formazione", "Salute"),
  nl: copy("Uitgelichte diensten", "Vorige foto", "Volgende foto", "Diavoorstelling pauzeren", "Diavoorstelling afspelen", "Meer diensten voor je huis en bedrijf", "Illustratieve afbeeldingen", "Werk in elke categorie", "Vakwerk, civiele werken, publieke werken, commerciële diensten, beroepen, opleiding en zorg.", "Doorlopende fotoslideshow van Ubertradies-categorieën", "Alles", "Vakwerk", "Civiel", "Overheid", "Commercieel", "Professioneel", "Opleiding", "Zorg"),
  pl: copy("Wyróżnione usługi", "Poprzednie zdjęcie", "Następne zdjęcie", "Wstrzymaj pokaz slajdów", "Uruchom pokaz slajdów", "Więcej usług dla domu i firmy", "Zdjęcia ilustracyjne", "Praca w każdej kategorii", "Rzemiosło, roboty cywilne, prace publiczne, usługi komercyjne, zawody, szkolenia i opieka.", "Przesuwany pokaz zdjęć kategorii Ubertradies", "Wszystkie", "Rzemiosło", "Roboty cywilne", "Publiczne", "Komercyjne", "Zawodowe", "Szkolenia", "Zdrowie"),
  tr: copy("Öne çıkan hizmetler", "Önceki fotoğraf", "Sonraki fotoğraf", "Slayt gösterisini duraklat", "Slayt gösterisini oynat", "Eviniz ve işiniz için daha fazla hizmet", "Temsili görseller", "Her kategoride iş", "Zanaatlar, inşaat mühendisliği, kamu işleri, ticari hizmetler, meslekler, eğitim ve bakım.", "Ubertradies kategorilerinin kayan fotoğraf slaytı", "Tümü", "Zanaatlar", "Altyapı", "Kamu", "Ticari", "Profesyonel", "Eğitim", "Sağlık"),
  ar: copy("خدمات مميزة", "الصورة السابقة", "الصورة التالية", "إيقاف عرض الشرائح مؤقتًا", "تشغيل عرض الشرائح", "المزيد من الخدمات لمنزلك وعملك", "صور توضيحية", "عمل في كل فئة", "الحرف، والأشغال المدنية، والأشغال العامة، والخدمات التجارية، والمهن، والتدريب، والرعاية.", "عرض صور متحرك لفئات Ubertradies", "الكل", "الحرف", "الأشغال المدنية", "الحكومة", "تجاري", "مهني", "التدريب", "الصحة"),
  hi: copy("प्रमुख सेवाएँ", "पिछली तस्वीर", "अगली तस्वीर", "स्लाइड शो रोकें", "स्लाइड शो चलाएँ", "आपके घर और व्यवसाय के लिए और सेवाएँ", "उदाहरण के लिए तस्वीरें", "हर श्रेणी में काम", "शिल्प, सिविल कार्य, सार्वजनिक कार्य, वाणिज्यिक सेवाएँ, पेशे, प्रशिक्षण और देखभाल।", "Ubertradies श्रेणियों का चलता फोटो स्लाइडशो", "सभी", "शिल्प", "सिविल कार्य", "सरकारी", "वाणिज्यिक", "पेशेवर", "प्रशिक्षण", "स्वास्थ्य"),
  "zh-Hans": copy("精选服务", "上一张照片", "下一张照片", "暂停幻灯片", "播放幻灯片", "更多家庭和企业服务", "图片仅供示意", "覆盖每个类别的工作", "技工、土木工程、公共工程、商业服务、专业服务、培训与护理。", "Ubertradies 各类别滚动照片幻灯片", "全部", "技工", "土木工程", "政府公共", "商业", "专业", "培训", "健康护理"),
  "zh-Hant": copy("精選服務", "上一張照片", "下一張照片", "暫停幻燈片", "播放幻燈片", "更多家庭與企業服務", "圖片僅供示意", "涵蓋每個類別的工作", "技工、土木工程、公共工程、商業服務、專業服務、培訓與照護。", "Ubertradies 各類別滾動照片幻燈片", "全部", "技工", "土木工程", "政府公共", "商業", "專業", "培訓", "健康照護"),
  ja: copy("注目のサービス", "前の写真", "次の写真", "スライドショーを一時停止", "スライドショーを再生", "ご家庭やビジネス向けのその他のサービス", "イメージ画像", "すべての分野の仕事", "技能職、土木、公共事業、商業サービス、専門職、研修、ケア。", "Ubertradiesのカテゴリーを流れる写真スライドショー", "すべて", "技能職", "土木", "公共", "商業", "専門職", "研修", "医療・ケア"),
  ko: copy("주요 서비스", "이전 사진", "다음 사진", "슬라이드 쇼 일시 정지", "슬라이드 쇼 재생", "가정과 비즈니스를 위한 더 많은 서비스", "예시 이미지", "모든 분야의 작업", "기능직, 토목, 공공 사업, 상업 서비스, 전문직, 교육, 돌봄.", "Ubertradies 카테고리 롤링 사진 슬라이드쇼", "전체", "기능직", "토목", "공공", "상업", "전문", "교육", "보건"),
  vi: copy("Dịch vụ nổi bật", "Ảnh trước", "Ảnh tiếp theo", "Tạm dừng trình chiếu", "Phát trình chiếu", "Thêm dịch vụ cho gia đình và doanh nghiệp", "Hình ảnh minh họa", "Công việc ở mọi hạng mục", "Nghề thủ công, công trình dân dụng, công trình công, dịch vụ thương mại, chuyên môn, đào tạo và chăm sóc.", "Trình chiếu ảnh chạy liên tục các hạng mục Ubertradies", "Tất cả", "Nghề", "Dân dụng", "Công", "Thương mại", "Chuyên môn", "Đào tạo", "Y tế"),
  id: copy("Layanan unggulan", "Foto sebelumnya", "Foto berikutnya", "Jeda tayangan slide", "Putar tayangan slide", "Layanan lainnya untuk rumah dan bisnis Anda", "Gambar ilustrasi", "Pekerjaan di setiap kategori", "Keahlian, pekerjaan sipil, pekerjaan umum, layanan komersial, profesi, pelatihan, dan perawatan.", "Tayangan foto berjalan kategori Ubertradies", "Semua", "Keahlian", "Sipil", "Pemerintah", "Komersial", "Profesional", "Pelatihan", "Kesehatan"),
  th: copy("บริการแนะนำ", "รูปก่อนหน้า", "รูปถัดไป", "หยุดสไลด์โชว์ชั่วคราว", "เล่นสไลด์โชว์", "บริการเพิ่มเติมสำหรับบ้านและธุรกิจของคุณ", "ภาพประกอบ", "งานในทุกหมวด", "งานช่าง งานโยธา งานสาธารณะ บริการเชิงพาณิชย์ วิชาชีพ การฝึกอบรม และการดูแล", "สไลด์โชว์ภาพเลื่อนของหมวด Ubertradies", "ทั้งหมด", "งานช่าง", "โยธา", "ภาครัฐ", "พาณิชย์", "วิชาชีพ", "ฝึกอบรม", "สุขภาพ"),
  fil: copy("Mga tampok na serbisyo", "Nakaraang larawan", "Susunod na larawan", "I-pause ang slideshow", "I-play ang slideshow", "Higit pang serbisyo para sa iyong tahanan at negosyo", "Mga larawang ilustrasyon lamang", "Trabaho sa bawat kategorya", "Mga trade, civil works, pampublikong gawain, komersyal na serbisyo, propesyon, pagsasanay, at pangangalaga.", "Umiikot na photo slideshow ng mga kategorya ng Ubertradies", "Lahat", "Trades", "Civil works", "Gobyerno", "Komersyal", "Propesyonal", "Pagsasanay", "Kalusugan"),
  ru: copy("Популярные услуги", "Предыдущее фото", "Следующее фото", "Приостановить слайд-шоу", "Запустить слайд-шоу", "Другие услуги для дома и бизнеса", "Иллюстративные изображения", "Работа в каждой категории", "Ремёсла, гражданские работы, общественные работы, коммерческие услуги, профессии, обучение и уход.", "Бегущее фотослайд-шоу категорий Ubertradies", "Все", "Ремёсла", "Гражданские", "Госсектор", "Коммерция", "Профессии", "Обучение", "Здоровье"),
  uk: copy("Популярні послуги", "Попереднє фото", "Наступне фото", "Призупинити слайд-шоу", "Запустити слайд-шоу", "Інші послуги для дому та бізнесу", "Ілюстративні зображення", "Робота в кожній категорії", "Ремесла, цивільні роботи, громадські роботи, комерційні послуги, професії, навчання та догляд.", "Рухоме фотослайд-шоу категорій Ubertradies", "Усі", "Ремесла", "Цивільні", "Державні", "Комерція", "Професії", "Навчання", "Здоров’я"),
  sw: copy("Huduma teule", "Picha iliyotangulia", "Picha inayofuata", "Sitisha onyesho la picha", "Anzisha onyesho la picha", "Huduma zaidi kwa nyumba na biashara yako", "Picha za mfano", "Kazi katika kila kundi", "Ufundi, kazi za kiraia, kazi za umma, huduma za kibiashara, taaluma, mafunzo na utunzaji.", "Onyesho la picha linalosonga la kategoria za Ubertradies", "Zote", "Ufundi", "Kiraia", "Serikali", "Biashara", "Taaluma", "Mafunzo", "Afya"),
  he: copy("שירותים נבחרים", "התמונה הקודמת", "התמונה הבאה", "השהיית מצגת", "הפעלת מצגת", "שירותים נוספים לבית ולעסק שלך", "תמונות להמחשה", "עבודה בכל קטגוריה", "מקצועות, עבודות אזרחיות, עבודות ציבוריות, שירותים מסחריים, מקצועות חופשיים, הכשרה וטיפול.", "מצגת תמונות נעה של קטגוריות Ubertradies", "הכול", "מקצועות", "עבודות אזרחיות", "ציבורי", "מסחרי", "מקצועי", "הכשרה", "בריאות"),
  ur: copy("نمایاں خدمات", "پچھلی تصویر", "اگلی تصویر", "سلائیڈ شو روکیں", "سلائیڈ شو چلائیں", "آپ کے گھر اور کاروبار کے لیے مزید خدمات", "وضاحتی تصاویر", "ہر زمرے میں کام", "ہنر، سول ورکس، عوامی کام، تجارتی خدمات، پیشے، تربیت اور دیکھ بھال۔", "Ubertradies زمروں کا چلتا ہوا تصویری سلائیڈ شو", "تمام", "ہنر", "سول ورکس", "سرکاری", "تجارتی", "پیشہ ورانہ", "تربیت", "صحت"),
};

type SlideLabels = Record<HomeSlideLabelKey, string>;

function labels(
  bricklaying: string,
  tiling: string,
  fencing: string,
  concreting: string,
  roadworks: string,
  drainage: string,
  bridges: string,
  utilities: string,
  council: string,
  civic: string,
  schools: string,
  hospitals: string,
  commercial: string,
  maintenance: string,
  certifiers: string,
  designers: string,
): SlideLabels {
  return {
    bricklaying,
    tiling,
    fencing,
    concreting,
    roadworks,
    drainage,
    bridges,
    utilities,
    council,
    civic,
    schools,
    hospitals,
    commercial,
    maintenance,
    certifiers,
    designers,
  };
}

export const HOME_SLIDE_LABELS: Record<LocaleCode, SlideLabels> = {
  en: labels("Bricklaying", "Tiling", "Fencing", "Concreting", "Roadworks", "Drainage", "Bridges", "Utilities", "Council works", "Public facilities", "Schools", "Hospitals", "Commercial & industrial", "Maintenance", "Certifiers", "Designers"),
  es: labels("Albañilería", "Alicatado", "Cercas", "Hormigón", "Obras viales", "Drenaje", "Puentes", "Servicios públicos", "Obras municipales", "Instalaciones públicas", "Escuelas", "Hospitales", "Comercial e industrial", "Mantenimiento", "Certificadores", "Diseñadores"),
  fr: labels("Maçonnerie", "Carrelage", "Clôtures", "Béton", "Travaux routiers", "Drainage", "Ponts", "Réseaux", "Travaux municipaux", "Équipements publics", "Écoles", "Hôpitaux", "Commercial et industriel", "Maintenance", "Certificateurs", "Designers"),
  de: labels("Maurerarbeiten", "Fliesenlegen", "Zaunbau", "Betonarbeiten", "Straßenbau", "Entwässerung", "Brücken", "Versorgungsnetze", "Kommunale Arbeiten", "Öffentliche Einrichtungen", "Schulen", "Krankenhäuser", "Gewerbe und Industrie", "Instandhaltung", "Prüfer", "Designer"),
  pt: labels("Alvenaria", "Revestimento", "Cercas", "Concretagem", "Obras viárias", "Drenagem", "Pontes", "Utilidades", "Obras municipais", "Instalações públicas", "Escolas", "Hospitais", "Comercial e industrial", "Manutenção", "Certificadores", "Designers"),
  it: labels("Muratura", "Piastrellatura", "Recinzioni", "Calcestruzzo", "Lavori stradali", "Drenaggio", "Ponti", "Reti di servizio", "Lavori comunali", "Strutture pubbliche", "Scuole", "Ospedali", "Commerciale e industriale", "Manutenzione", "Certificatori", "Designer"),
  nl: labels("Metselwerk", "Tegelwerk", "Hekwerk", "Betonwerk", "Wegenbouw", "Afwatering", "Bruggen", "Nutsvoorzieningen", "Gemeentelijk werk", "Publieke voorzieningen", "Scholen", "Ziekenhuizen", "Commercieel en industrieel", "Onderhoud", "Certificeerders", "Ontwerpers"),
  pl: labels("Murarka", "Glazurnictwo", "Ogrodzenia", "Betonowanie", "Roboty drogowe", "Odwodnienie", "Mosty", "Media", "Prace gminne", "Obiekty publiczne", "Szkoły", "Szpitale", "Komercyjne i przemysłowe", "Konserwacja", "Certyfikatorzy", "Projektanci"),
  tr: labels("Duvarcılık", "Fayans", "Çit", "Beton", "Yol çalışmaları", "Drenaj", "Köprüler", "Altyapı hatları", "Belediye işleri", "Kamu tesisleri", "Okullar", "Hastaneler", "Ticari ve endüstriyel", "Bakım", "Belgelendiriciler", "Tasarımcılar"),
  ar: labels("البناء بالطوب", "التبليط", "الأسوار", "الخرسانة", "أعمال الطرق", "الصرف", "الجسور", "المرافق", "أعمال البلدية", "المرافق العامة", "المدارس", "المستشفيات", "تجاري وصناعي", "الصيانة", "جهات الاعتماد", "المصممون"),
  hi: labels("ईंट चिनाई", "टाइल लगाना", "बाड़ लगाना", "कंक्रीट कार्य", "सड़क कार्य", "जल निकासी", "पुल", "उपयोगिताएँ", "नगर निगम कार्य", "सार्वजनिक सुविधाएँ", "स्कूल", "अस्पताल", "वाणिज्यिक और औद्योगिक", "रखरखाव", "प्रमाणक", "डिज़ाइनर"),
  "zh-Hans": labels("砌砖", "铺贴瓷砖", "围栏", "混凝土", "道路工程", "排水", "桥梁", "公用设施", "市政工程", "公共设施", "学校", "医院", "商业与工业", "维护保养", "认证人员", "设计师"),
  "zh-Hant": labels("砌磚", "鋪貼磁磚", "圍欄", "混凝土", "道路工程", "排水", "橋樑", "公用設施", "市政工程", "公共設施", "學校", "醫院", "商業與工業", "維護保養", "認證人員", "設計師"),
  ja: labels("れんが積み", "タイル張り", "フェンス", "コンクリート", "道路工事", "排水", "橋梁", "インフラ設備", "自治体工事", "公共施設", "学校", "病院", "商業・産業", "メンテナンス", "認証者", "デザイナー"),
  ko: labels("조적", "타일", "울타리", "콘크리트", "도로 공사", "배수", "교량", "유틸리티", "지자체 공사", "공공 시설", "학교", "병원", "상업 및 산업", "유지보수", "인증 담당", "디자이너"),
  vi: labels("Xây gạch", "Ốp lát", "Hàng rào", "Bê tông", "Thi công đường", "Thoát nước", "Cầu", "Hạ tầng tiện ích", "Công trình hội đồng", "Cơ sở công cộng", "Trường học", "Bệnh viện", "Thương mại và công nghiệp", "Bảo trì", "Người chứng nhận", "Nhà thiết kế"),
  id: labels("Pemasangan bata", "Pemasangan ubin", "Pagar", "Beton", "Pekerjaan jalan", "Drainase", "Jembatan", "Utilitas", "Pekerjaan dewan", "Fasilitas publik", "Sekolah", "Rumah sakit", "Komersial dan industri", "Pemeliharaan", "Petugas sertifikasi", "Desainer"),
  th: labels("งานก่ออิฐ", "งานปูกระเบื้อง", "รั้ว", "คอนกรีต", "งานถนน", "ระบบระบายน้ำ", "สะพาน", "สาธารณูปโภค", "งานของสภาท้องถิ่น", "สิ่งอำนวยความสะดวกสาธารณะ", "โรงเรียน", "โรงพยาบาล", "เชิงพาณิชย์และอุตสาหกรรม", "บำรุงรักษา", "ผู้รับรอง", "นักออกแบบ"),
  fil: labels("Pagmamason", "Pag-tile", "Bakod", "Kongkreto", "Gawaing kalsada", "Drainage", "Tulay", "Utilities", "Gawaing konseho", "Pampublikong pasilidad", "Mga paaralan", "Mga ospital", "Komersyal at industriyal", "Maintenance", "Mga certifier", "Mga designer"),
  ru: labels("Кладка", "Плитка", "Заборы", "Бетон", "Дорожные работы", "Дренаж", "Мосты", "Коммуникации", "Муниципальные работы", "Общественные объекты", "Школы", "Больницы", "Коммерция и промышленность", "Обслуживание", "Сертификаторы", "Дизайнеры"),
  uk: labels("Мурування", "Плитка", "Паркани", "Бетон", "Дорожні роботи", "Дренаж", "Мости", "Комунікації", "Муніципальні роботи", "Громадські об’єкти", "Школи", "Лікарні", "Комерція та промисловість", "Обслуговування", "Сертифікатори", "Дизайнери"),
  sw: labels("Uashi", "Vigae", "Uzio", "Zege", "Kazi za barabara", "Mifereji", "Madaraja", "Huduma za umma", "Kazi za halmashauri", "Vifaa vya umma", "Shule", "Hospitali", "Biashara na viwanda", "Matengenezo", "Wathibitishaji", "Wabunifu"),
  he: labels("בנייה בלבנים", "ריצוף", "גדרות", "בטון", "עבודות כביש", "ניקוז", "גשרים", "תשתיות", "עבודות רשות", "מתקנים ציבוריים", "בתי ספר", "בתי חולים", "מסחרי ותעשייתי", "תחזוקה", "מאשרים", "מעצבים"),
  ur: labels("اینٹوں کا کام", "ٹائل لگانا", "باڑ", "کنکریٹ", "سڑک کا کام", "نکاسی", "پل", "یوٹیلیٹیز", "کونسل کے کام", "عوامی سہولیات", "اسکول", "ہسپتال", "تجارتی اور صنعتی", "دیکھ بھال", "سرٹیفائر", "ڈیزائنرز"),
};

export const HOME_FIND_HEADING: Record<LocaleCode, string> = {
  en: "Find a tradie or a professional",
  es: "Encuentra un profesional o un oficio",
  fr: "Trouvez un artisan ou un professionnel",
  de: "Finden Sie einen Handwerker oder Fachmann",
  pt: "Encontre um profissional ou um prestador",
  it: "Trova un artigiano o un professionista",
  nl: "Vind een vakman of een professional",
  pl: "Znajdź fachowca lub specjalistę",
  tr: "Bir usta veya profesyonel bulun",
  ar: "اعثر على حرفي أو مهني",
  hi: "कोई कारीगर या पेशेवर खोजें",
  "zh-Hans": "寻找技工或专业人士",
  "zh-Hant": "尋找技工或專業人士",
  ja: "職人または専門家を探す",
  ko: "기술자 또는 전문가를 찾아보세요",
  vi: "Tìm thợ hoặc chuyên gia",
  id: "Temukan tukang atau profesional",
  th: "ค้นหาช่างหรือผู้เชี่ยวชาญ",
  fil: "Maghanap ng tradesperson o propesyonal",
  ru: "Найдите мастера или специалиста",
  uk: "Знайдіть майстра або фахівця",
  sw: "Tafuta fundi au mtaalamu",
  he: "מצאו בעל מקצוע או איש מקצוע",
  ur: "کوئی کاریگر یا پیشہ ور تلاش کریں",
};

export const HOME_SLIDE_EXTRA_LABELS: Record<LocaleCode, { gardener: string; lawnMowing: string }> = {
  en: { gardener: "Gardeners", lawnMowing: "Lawn mowing" },
  es: { gardener: "Jardineros", lawnMowing: "Corte de césped" },
  fr: { gardener: "Jardiniers", lawnMowing: "Tonte de pelouse" },
  de: { gardener: "Gärtner", lawnMowing: "Rasenmähen" },
  pt: { gardener: "Jardineiros", lawnMowing: "Corte de relva" },
  it: { gardener: "Giardinieri", lawnMowing: "Taglio del prato" },
  nl: { gardener: "Hoveniers", lawnMowing: "Gras maaien" },
  pl: { gardener: "Ogrodnicy", lawnMowing: "Koszenie trawnika" },
  tr: { gardener: "Bahçıvanlar", lawnMowing: "Çim biçme" },
  ar: { gardener: "البستانيون", lawnMowing: "جز العشب" },
  hi: { gardener: "माली", lawnMowing: "लॉन कटाई" },
  "zh-Hans": { gardener: "园丁", lawnMowing: "草坪修剪" },
  "zh-Hant": { gardener: "園丁", lawnMowing: "草坪修剪" },
  ja: { gardener: "庭師", lawnMowing: "芝刈り" },
  ko: { gardener: "정원사", lawnMowing: "잔디 깎기" },
  vi: { gardener: "Người làm vườn", lawnMowing: "Cắt cỏ" },
  id: { gardener: "Tukang kebun", lawnMowing: "Pemotong rumput" },
  th: { gardener: "คนสวน", lawnMowing: "ตัดหญ้า" },
  fil: { gardener: "Mga hardinero", lawnMowing: "Paggapas ng damo" },
  ru: { gardener: "Садовники", lawnMowing: "Стрижка газона" },
  uk: { gardener: "Садівники", lawnMowing: "Стрижка газону" },
  sw: { gardener: "Wapanda bustani", lawnMowing: "Kukata nyasi" },
  he: { gardener: "גננים", lawnMowing: "כיסוח דשא" },
  ur: { gardener: "مالی", lawnMowing: "لان کی کٹائی" },
};
