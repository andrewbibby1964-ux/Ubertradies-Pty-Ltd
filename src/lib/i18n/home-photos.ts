import type { LocaleCode } from "./locales";

type PhotoCopy = {
  carousel: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
  gallery: string;
  illustrative: string;
};

function copy(
  carousel: string,
  previous: string,
  next: string,
  pause: string,
  play: string,
  gallery: string,
  illustrative: string,
): PhotoCopy {
  return { carousel, previous, next, pause, play, gallery, illustrative };
}

export const HOME_PHOTO_COPY: Record<LocaleCode, PhotoCopy> = {
  en: copy("Featured services", "Previous photo", "Next photo", "Pause slideshow", "Play slideshow", "More services for your home and business", "Illustrative images"),
  es: copy("Servicios destacados", "Foto anterior", "Foto siguiente", "Pausar presentación", "Reproducir presentación", "Más servicios para tu hogar y tu negocio", "Imágenes ilustrativas"),
  fr: copy("Services à la une", "Photo précédente", "Photo suivante", "Mettre le diaporama en pause", "Lancer le diaporama", "D’autres services pour votre maison et votre entreprise", "Images d’illustration"),
  de: copy("Ausgewählte Dienstleistungen", "Vorheriges Foto", "Nächstes Foto", "Diashow pausieren", "Diashow starten", "Weitere Dienstleistungen für Ihr Zuhause und Ihr Unternehmen", "Symbolbilder"),
  pt: copy("Serviços em destaque", "Foto anterior", "Próxima foto", "Pausar apresentação", "Reproduzir apresentação", "Mais serviços para sua casa e sua empresa", "Imagens ilustrativas"),
  it: copy("Servizi in evidenza", "Foto precedente", "Foto successiva", "Metti in pausa la presentazione", "Avvia la presentazione", "Altri servizi per la tua casa e la tua attività", "Immagini illustrative"),
  nl: copy("Uitgelichte diensten", "Vorige foto", "Volgende foto", "Diavoorstelling pauzeren", "Diavoorstelling afspelen", "Meer diensten voor je huis en bedrijf", "Illustratieve afbeeldingen"),
  pl: copy("Wyróżnione usługi", "Poprzednie zdjęcie", "Następne zdjęcie", "Wstrzymaj pokaz slajdów", "Uruchom pokaz slajdów", "Więcej usług dla domu i firmy", "Zdjęcia ilustracyjne"),
  tr: copy("Öne çıkan hizmetler", "Önceki fotoğraf", "Sonraki fotoğraf", "Slayt gösterisini duraklat", "Slayt gösterisini oynat", "Eviniz ve işiniz için daha fazla hizmet", "Temsili görseller"),
  ar: copy("خدمات مميزة", "الصورة السابقة", "الصورة التالية", "إيقاف عرض الشرائح مؤقتًا", "تشغيل عرض الشرائح", "المزيد من الخدمات لمنزلك وعملك", "صور توضيحية"),
  hi: copy("प्रमुख सेवाएँ", "पिछली तस्वीर", "अगली तस्वीर", "स्लाइड शो रोकें", "स्लाइड शो चलाएँ", "आपके घर और व्यवसाय के लिए और सेवाएँ", "उदाहरण के लिए तस्वीरें"),
  "zh-Hans": copy("精选服务", "上一张照片", "下一张照片", "暂停幻灯片", "播放幻灯片", "更多家庭和企业服务", "图片仅供示意"),
  "zh-Hant": copy("精選服務", "上一張照片", "下一張照片", "暫停幻燈片", "播放幻燈片", "更多家庭與企業服務", "圖片僅供示意"),
  ja: copy("注目のサービス", "前の写真", "次の写真", "スライドショーを一時停止", "スライドショーを再生", "ご家庭やビジネス向けのその他のサービス", "イメージ画像"),
  ko: copy("주요 서비스", "이전 사진", "다음 사진", "슬라이드 쇼 일시 정지", "슬라이드 쇼 재생", "가정과 비즈니스를 위한 더 많은 서비스", "예시 이미지"),
  vi: copy("Dịch vụ nổi bật", "Ảnh trước", "Ảnh tiếp theo", "Tạm dừng trình chiếu", "Phát trình chiếu", "Thêm dịch vụ cho gia đình và doanh nghiệp", "Hình ảnh minh họa"),
  id: copy("Layanan unggulan", "Foto sebelumnya", "Foto berikutnya", "Jeda tayangan slide", "Putar tayangan slide", "Layanan lainnya untuk rumah dan bisnis Anda", "Gambar ilustrasi"),
  th: copy("บริการแนะนำ", "รูปก่อนหน้า", "รูปถัดไป", "หยุดสไลด์โชว์ชั่วคราว", "เล่นสไลด์โชว์", "บริการเพิ่มเติมสำหรับบ้านและธุรกิจของคุณ", "ภาพประกอบ"),
  fil: copy("Mga tampok na serbisyo", "Nakaraang larawan", "Susunod na larawan", "I-pause ang slideshow", "I-play ang slideshow", "Higit pang serbisyo para sa iyong tahanan at negosyo", "Mga larawang ilustrasyon lamang"),
  ru: copy("Популярные услуги", "Предыдущее фото", "Следующее фото", "Приостановить слайд-шоу", "Запустить слайд-шоу", "Другие услуги для дома и бизнеса", "Иллюстративные изображения"),
  uk: copy("Популярні послуги", "Попереднє фото", "Наступне фото", "Призупинити слайд-шоу", "Запустити слайд-шоу", "Інші послуги для дому та бізнесу", "Ілюстративні зображення"),
  sw: copy("Huduma teule", "Picha iliyotangulia", "Picha inayofuata", "Sitisha onyesho la picha", "Anzisha onyesho la picha", "Huduma zaidi kwa nyumba na biashara yako", "Picha za mfano"),
  he: copy("שירותים נבחרים", "התמונה הקודמת", "התמונה הבאה", "השהיית מצגת", "הפעלת מצגת", "שירותים נוספים לבית ולעסק שלך", "תמונות להמחשה"),
  ur: copy("نمایاں خدمات", "پچھلی تصویر", "اگلی تصویر", "سلائیڈ شو روکیں", "سلائیڈ شو چلائیں", "آپ کے گھر اور کاروبار کے لیے مزید خدمات", "وضاحتی تصاویر"),
};
