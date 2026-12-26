export type PlanetTextureKind =
  | 'hub_nebula'
  | 'teal_swirl'
  | 'sky_clouds'
  | 'rose_marble'
  | 'gold_matte'
  | 'violet_moon';

export interface PortfolioWorkItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  accentFrom: string;
  accentTo: string;
  category: string;
}

export interface PortfolioGalleryImage {
  id: string;
  src: string;
  title: string;
  description?: string;
  url?: string;
  ctaLabel?: string;
}

export interface PlanetConfig {
  id: string;
  isHub?: boolean;
  name: string;
  service: string;
  tagline: string;
  description: string;
  highlights: string[];
  deliverables: string;
  whatsappText: string;
  primaryColor: string;
  secondaryColor: string;
  highlightColor: string;
  rimColor: string;
  textureKind: PlanetTextureKind;
  radius: number;
  // Base 3D spiral coordinates (tuned for mobile portrait & desktop visibility)
  spiralPos: [number, number, number];
  orbitRadius: number;
  orbitSpeed: number;
  initialAngle: number;
  orbitTiltX: number;
  orbitTiltZ: number;
  axialTilt: number;
  rotationSpeed: number;
  hasRing?: boolean;
  ringColor?: string;
  hasMoon?: boolean;
  moonColor?: string;
  roughness: number;
  metalness: number;
  portfolioSummary: string;
  portfolioWorks: PortfolioWorkItem[];
  galleryImages?: PortfolioGalleryImage[];
  cvSamples?: PortfolioGalleryImage[];
}

export const WHATSAPP_NUMBER = '962776489016';
export const DISCOUNT_CODE = 'JOY10';
export const REWARD_THRESHOLD = 3;

export function buildFormattedWhatsAppUrl(params: {
  planetName: string;
  serviceName: string;
  customerName: string;
  notes: string;
  hasDiscount: boolean;
}): string {
  const safeName = params.customerName.trim().slice(0, 80);
  const safeNotes = params.notes.trim().slice(0, 1000);
  const lines = [
    `مرحباً استوديو Joy Craft (جوي كرافت) ✨`,
    `أرغب في طلب خدمة: ${params.planetName} — ${params.serviceName}`,
    `الاسم: ${safeName || 'عميل Joy Craft'}`,
  ];

  if (safeNotes) {
    lines.push(`التفاصيل والملاحظات: ${safeNotes}`);
  }

  if (params.hasDiscount) {
    lines.push(`🎁 كود الخصم المفعّل: ${DISCOUNT_CODE} (خصم 10% بعد استكشاف 3 كواكب)`);
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export const HUB_PLANET: PlanetConfig = {
  id: 'hub',
  isHub: true,
  name: 'مقر Joy Craft',
  service: 'الاستوديو الإبداعي المتكامل',
  tagline: 'حيث تلتقي الحرفية بالتقنية لصناعة الجمال',
  description:
    'استوديو جوي كرافت الإبداعي يبتكر منتجات رقمية وتجارب بصرية مخصصة تجمع بين دفء التصميم الفني وقوة أدوات الذكاء الاصطناعي الحديثة.',
  highlights: [
    'تصاميم مخصصة بالكامل لهويتك ومشروعك',
    'تنفيذ سريع بجودة طباعة وعرض فائقة',
    'استشارة إبداعية مباشرة عبر واتساب',
  ],
  deliverables: 'مشاريع مخصصة · استشارات إبداعية · باقات متكاملة',
  whatsappText: 'باقة متكاملة من استوديو Joy Craft',
  primaryColor: '#8B5CF6',
  secondaryColor: '#4C1D95',
  highlightColor: '#F5B864',
  rimColor: '#C4B5FD',
  textureKind: 'hub_nebula',
  radius: 2.65,
  spiralPos: [0, 0, 0],
  orbitRadius: 0,
  orbitSpeed: 0,
  initialAngle: 0,
  orbitTiltX: 0,
  orbitTiltZ: 0,
  axialTilt: 0.32,
  rotationSpeed: 0.08,
  hasRing: true,
  ringColor: '#C4B5FD',
  hasMoon: true,
  moonColor: '#E9D5FF',
  roughness: 0.56,
  metalness: 0.16,
  portfolioSummary: 'مشاريع إبداعية متكاملة تجمع بين الرسم، السرد، الويب التفاعلي، والذكاء الاصطناعي.',
  portfolioWorks: [
    {
      id: 'hub-kdp',
      title: 'كتب Amazon KDP وتلوين الصور',
      subtitle: 'إصدارات منشورة عالمياً + 4 دفاتر تلوين مخصصة بالصور',
      badge: 'نشر وتصميم',
      accentFrom: '#14B8A6',
      accentTo: '#0F766E',
      category: 'كوكب الألوان',
    },
    {
      id: 'hub-stories',
      title: 'قصص الأطفال المخصصة',
      subtitle: 'حكايات تربوية مصورة تجعل طفلك بطل القصة',
      badge: 'تأليف ورسم',
      accentFrom: '#38BDF8',
      accentTo: '#0369A1',
      category: 'كوكب الحكايات',
    },
    {
      id: 'hub-web',
      title: 'المواقع التفاعلية والسير الذاتية ATS',
      subtitle: 'مواقع Claymorphism ثلاثية الأبعاد وسير احترافية',
      badge: 'أعمال وويب',
      accentFrom: '#D4AF37',
      accentTo: '#92400E',
      category: 'كوكب الأعمال',
    },
  ],
};

export const SERVICE_PLANETS: PlanetConfig[] = [
  {
    id: 'coloring',
    name: 'كوكب الألوان',
    service: 'دفاتر التلوين المخصصة وكتب KDP',
    tagline: 'إبداع ورقي ينبض بالحياة والألوان',
    description:
      'تحويل صوركم وذكرياتكم إلى دفاتر تلوين مخصصة فاخرة، وتصميم وتأليف كتب تلوين احترافية متوافقة تماماً مع معايير النشر العالمي Amazon KDP.',
    highlights: [
      '4 دفاتر تلوين مخصصة بالصور تم إنجازها بنجاح',
      'رسومات خطية متقنة جاهزة للطباعة بدقة 300 DPI',
      'أغلفة جذابة وتهيئة كاملة لمنصة Amazon KDP',
    ],
    deliverables: 'PDF جاهز للطباعة · غلاف متكامل · حقوق نشر كاملة',
    whatsappText: 'دفاتر التلوين المخصصة وكتب KDP',
    primaryColor: '#14B8A6',
    secondaryColor: '#0F5E59',
    highlightColor: '#67E8F9',
    rimColor: '#5EEAD4',
    textureKind: 'teal_swirl',
    radius: 1.08,
    spiralPos: [-4.3, 4.7, 2.2],
    orbitRadius: 6.4,
    orbitSpeed: 0.42,
    initialAngle: 2.35,
    orbitTiltX: 0.08,
    orbitTiltZ: -0.06,
    axialTilt: 0.22,
    rotationSpeed: 0.22,
    hasRing: false,
    hasMoon: true,
    moonColor: '#99F6E4',
    roughness: 0.62,
    metalness: 0.12,
    portfolioSummary: 'نماذج من دفاتر التلوين المخصصة بالصور وإصدارات Amazon KDP — اضغط على أي غلاف لعرضه بالحجم الكامل:',
    galleryImages: [
      {
        id: 'col-maen',
        src: '/assets/aistudio/Screenshot_20261122_013830_com_google_android_googlequicksearchbox_MainActivity_789208ce.jpg',
        title: 'دفتر تلوين معن',
      },
      {
        id: 'col-rifal',
        src: '/assets/aistudio/Screenshot_20261122_015817_com_google_android_googlequicksearchbox_MainActivity_7653119a.jpg',
        title: 'دفتر تلوين الأميرة ريفال',
      },
      {
        id: 'col-jood',
        src: '/assets/aistudio/Screenshot_20261122_013614_com_google_android_googlequicksearchbox_MainActivity_4b3a6f72.jpg',
        title: 'دفتر تلوين جود',
      },
      {
        id: 'col-mira',
        src: '/assets/aistudio/Screenshot_20261130_231912_com_openai_chatgpt_MainActivity_782eca39.jpg',
        title: 'دفتر تلوين ميرا',
      },
      {
        id: 'col-biso',
        src: '/assets/aistudio/file_00000000271c820aa88e6a2254b82317_8d50ca8f.webp',
        title: 'دفتر تلوين بيسو',
      },
      {
        id: 'col-yanal',
        src: '/assets/aistudio/file_00000000c8a88210894be67d8eedc137_c60f12b5.webp',
        title: 'دفتر تلوين البطل ينال',
      },
      {
        id: 'col-jordan',
        src: '/assets/aistudio/file_0000000012008210aa2d7bf33b4ad16a_d873d08c.webp',
        title: 'دفتر مغامرتي في الأردن',
      },
      {
        id: 'col-dima',
        src: '/assets/aistudio/file_0000000047dc81f482032e0a06a4501b_32e0dade.png',
        title: 'دفتر تلوين الأميرة ديما',
      },
    ],
    portfolioWorks: [
      {
        id: 'kdp-leo-luna',
        title: 'Leo & Luna – The Little Detectives Club',
        subtitle: 'كتاب مغامرات وتلوين تفاعلي للأطفال على Amazon KDP',
        badge: 'Amazon KDP',
        accentFrom: '#14B8A6',
        accentTo: '#0D9488',
        category: 'مغامرات أطفال',
      },
      {
        id: 'kdp-axolotl',
        title: 'Axolotl Adventures',
        subtitle: 'رحلات كائن الأكسولوتل اللطيف برسومات خطية مبهجة',
        badge: 'Amazon KDP',
        accentFrom: '#2DD4BF',
        accentTo: '#0F766E',
        category: 'رسومات لطيفة',
      },
      {
        id: 'kdp-style-atelier',
        title: 'The Style Atelier',
        subtitle: 'كتاب تلوين أزياء وتنسيقات عصرية لعشاق الموضة',
        badge: 'Amazon KDP',
        accentFrom: '#06B6D4',
        accentTo: '#155E75',
        category: 'أزياء وفنون',
      },
      {
        id: 'kdp-floral-muses',
        title: 'Floral Muses & Butterflies',
        subtitle: 'تشكيلات زهور وفراشات دقيقة للتلوين والاسترخاء',
        badge: 'Amazon KDP',
        accentFrom: '#34D399',
        accentTo: '#065F46',
        category: 'تلوين للكبار',
      },
      {
        id: 'kdp-little-bakery',
        title: 'My Little Bakery',
        subtitle: 'عالم المخبوزات والحلويات الساحر للتلوين الإبداعي',
        badge: 'Amazon KDP',
        accentFrom: '#5EEAD4',
        accentTo: '#115E59',
        category: 'قصص وتلوين',
      },
      {
        id: 'custom-photo-books',
        title: 'دفاتر التلوين المخصصة بالصور (4 مشاريع مكتملة)',
        subtitle: 'تحويل صور العائلة والأطفال إلى صفحات تلوين كرتونية للذكريات والهدايا',
        badge: '4 كتب منجزة',
        accentFrom: '#F59E0B',
        accentTo: '#0D9488',
        category: 'تخصيص خاص',
      },
    ],
  },
  {
    id: 'stories',
    name: 'كوكب الحكايات',
    service: 'قصص الأطفال المخصصة',
    tagline: 'حيث يصبح طفلك بطل المغامرة',
    description:
      'تأليف ورسم قصص أطفال ساحرة تُكتب وتُرسم خصيصاً باسم طفلك وشخصيته، بأسلوب تربوي دافئ ورسومات غنية تُنمّي الخيال وتبقى ذكرى خالدة.',
    highlights: [
      'بطولة مخصصة باسم الطفل وملامحه',
      'سرد تربوي مشوق مناسب لمختلف الأعمار',
      'نسخة رقمية تفاعلية ونسخة جاهزة للطباعة الفاخرة',
    ],
    deliverables: 'قصة مصورة كاملة · إهداء خاص · ملف طباعة فاخر',
    whatsappText: 'قصص الأطفال المخصصة',
    primaryColor: '#7DD3FC',
    secondaryColor: '#0369A1',
    highlightColor: '#E0F2FE',
    rimColor: '#BAE6FD',
    textureKind: 'sky_clouds',
    radius: 1.04,
    spiralPos: [4.4, 4.9, -0.8],
    orbitRadius: 7.2,
    orbitSpeed: 0.36,
    initialAngle: 0.72,
    orbitTiltX: -0.09,
    orbitTiltZ: 0.07,
    axialTilt: 0.18,
    rotationSpeed: 0.2,
    hasRing: false,
    hasMoon: true,
    moonColor: '#E0F2FE',
    roughness: 0.52,
    metalness: 0.1,
    portfolioSummary: 'نماذج من قصص الأطفال المخصصة والمصورة — اضغط على أي غلاف لعرضه بالحجم الكامل:',
    galleryImages: [
      {
        id: 'story-jawana-aseel-rahaf',
        src: '/assets/aistudio/file_00000000965c81f4a893abf4783cdf58_84eeb2dc.webp',
        title: 'جوانه وأصيل ورهف وصندوق النجوم',
      },
      {
        id: 'story-mia-too-loud',
        src: '/assets/aistudio/file_0000000033448246b9fd3eb9349e9430_eb37b548.png',
        title: 'ميا واليوم الصاخب (نادي الإشارة)',
      },
      {
        id: 'story-leo-luna-detectives',
        src: '/assets/aistudio/file_00000000029c8210803b3988e002e845_3a45dbe4.png',
        title: 'ليو ولونا: نادي المحققين الصغار',
      },
    ],
    portfolioWorks: [
      {
        id: 'story-space-explorer',
        title: 'رحلة البطل الصغير بين الكواكب',
        subtitle: 'قصة مصورة تعزز الشجاعة وحب الاكتشاف للأعمار 4–8 سنوات',
        badge: 'أكثر طلباً',
        accentFrom: '#38BDF8',
        accentTo: '#0284C7',
        category: 'خيال علمي',
      },
      {
        id: 'story-dream-garden',
        title: 'حديقة الأحلام والطيور المغردة',
        subtitle: 'حكاية دافئة قبل النوم غنية بالقيم واللطف والرسوم الباستيل',
        badge: 'طباعة فاخرة',
        accentFrom: '#7DD3FC',
        accentTo: '#0369A1',
        category: 'قيم وتربية',
      },
      {
        id: 'story-bilingual',
        title: 'قصص ثنائية اللغة (عربي / إنجليزي)',
        subtitle: 'تطوير مهارات القراءة المبكرة مع صفحة إهداء عائلية خاصة',
        badge: 'ثنائي اللغة',
        accentFrom: '#60A5FA',
        accentTo: '#1D4ED8',
        category: 'تعليمي',
      },
    ],
  },
  {
    id: 'events',
    name: 'كوكب المناسبات',
    service: 'الدعوات الرقمية التفاعلية',
    tagline: 'دعوات أنيقة تسبق لحظاتكم السعيدة',
    description:
      'تصميم دعوات إلكترونية وتفاعلية لحفلات الزفاف والتخرج وأعياد الميلاد، تجمع بين الحركة الانسيابية وربط الموقع وتأكيد الحضور الذكي بلمسة واحدة.',
    highlights: [
      'دعوات ويب تفاعلية أو فيديو موشن أنيق',
      'رابط خريطة القاعة وزر تأكيد الحضور RSVP',
      'تصميم متجاوب يظهر بروعة على جميع الهواتف',
    ],
    deliverables: 'رابط دعوة خاص · بطاقة مشاركة واتساب · موسيقى هادئة',
    whatsappText: 'الدعوات الرقمية التفاعلية',
    primaryColor: '#F472B6',
    secondaryColor: '#9D174D',
    highlightColor: '#FCE7F3',
    rimColor: '#F9A8D4',
    textureKind: 'rose_marble',
    radius: 1.0,
    spiralPos: [4.6, -3.5, 2.8],
    orbitRadius: 8.1,
    orbitSpeed: 0.32,
    initialAngle: 5.55,
    orbitTiltX: 0.1,
    orbitTiltZ: 0.05,
    axialTilt: 0.28,
    rotationSpeed: 0.24,
    hasRing: false,
    hasMoon: false,
    roughness: 0.56,
    metalness: 0.15,
    portfolioSummary: 'مجموعة من تصاميم الدعوات الرقمية المصممة في Joy Craft — اضغط على أي بطاقة لعرضها بالحجم الكامل:',
    galleryImages: [
      {
        id: 'inv-hajer-abdullah',
        src: '/assets/aistudio/IMG-20260327-WA0004_d3ab5c3b.jpg',
        title: 'دعوة زفاف هاجر وعبدالله',
      },
      {
        id: 'inv-abdullah-lian',
        src: '/assets/aistudio/____________________________________20261210_094254______34538dd5.png',
        title: 'دعوة زفاف عبدالله وليان',
      },
      {
        id: 'inv-classic-monochrome',
        src: '/assets/aistudio/____Instagram____________________________20261210_094118______d11a79ad.png',
        title: 'بطاقة عقد قران كلاسيكية',
      },
      {
        id: 'inv-watercolor-floral',
        src: '/assets/aistudio/Floral_Watercolor_Illustration_Wedding_Invitation_20261210_093233______0d65d2bc.png',
        title: 'دعوة زفاف بزهور مائية',
      },
      {
        id: 'inv-mehndi-luxury',
        src: '/assets/aistudio/Pink_and_Beige_Floral_Mehndi_Invitation_20261210_093315______36ce19fe.png',
        title: 'دعوة حنّاء وزفاف فاخرة',
      },
      {
        id: 'inv-grad-malak',
        src: '/assets/aistudio/______________________________20261206_160823______3dc8e1c0.png',
        title: 'دعوة حفل تخرج (ملاك)',
      },
      {
        id: 'inv-grad-purple',
        src: '/assets/aistudio/________________________________20261206_160840______a4f44638.png',
        title: 'دعوة تخرج بزهور بنفسجية',
      },
      {
        id: 'inv-birthday-balloons',
        src: '/assets/aistudio/_____________________________________________________20261206_161418______e64db9e0.png',
        title: 'دعوة عيد ميلاد سعيد',
      },
    ],
    portfolioWorks: [
      {
        id: 'event-wedding-royal',
        title: 'دعوة زفاف ملكية تفاعلية',
        subtitle: 'مظروف متحرك مع عدّاد تنازلي، خريطة GPS، وتأكيد حضور',
        badge: 'زفاف',
        accentFrom: '#F472B6',
        accentTo: '#BE185D',
        category: 'مناسبات كبرى',
      },
      {
        id: 'event-grad-star',
        title: 'دعوة حفل تخرج نجمي',
        subtitle: 'تصميم شبابي عصري مع ألبوم صور مصغر وتهنئة فورية',
        badge: 'تخرج',
        accentFrom: '#FB7185',
        accentTo: '#9D174D',
        category: 'حفلات تخرج',
      },
      {
        id: 'event-birthday-kids',
        title: 'دعوة عيد ميلاد كرتونية',
        subtitle: 'شخصيات مرحة وألوان باستيل مبهجة مع تفاصيل الموقع',
        badge: 'أعياد ميلاد',
        accentFrom: '#F9A8D4',
        accentTo: '#DB2777',
        category: 'عائلي',
      },
    ],
  },
  {
    id: 'business',
    name: 'كوكب الأعمال',
    service: 'السيرة الذاتية ATS والمواقع',
    tagline: 'حضور مهني يفتح لك أبواب الفرص',
    description:
      'كتابة وتصميم سير ذاتية احترافية متوافقة مع أنظمة الفرز الآلي ATS بالعربية والإنجليزية، إلى جانب تطوير مواقع تفاعلية بتقنيات الـ 3D و Claymorphism.',
    highlights: [
      'هيكلة متوافقة بنسبة عالية مع أنظمة الفرز الآلي ATS',
      'مواقع تعريفية ثلاثية الأبعاد بتصميم Claymorphism عصري',
      'صياغة إنجازات احترافية تعزز فرص القبول الوظيفي',
    ],
    deliverables: 'CV بصيغتي PDF و Word · موقع 3D تفاعلي متجاوب',
    whatsappText: 'السيرة الذاتية ATS والمواقع التفاعلية 3D',
    primaryColor: '#D4AF37',
    secondaryColor: '#78571A',
    highlightColor: '#FEF08A',
    rimColor: '#FDE68A',
    textureKind: 'gold_matte',
    radius: 1.18,
    spiralPos: [-4.5, -4.1, 1.6],
    orbitRadius: 8.9,
    orbitSpeed: 0.28,
    initialAngle: 3.72,
    orbitTiltX: -0.08,
    orbitTiltZ: -0.08,
    axialTilt: 0.42,
    rotationSpeed: 0.16,
    hasRing: true,
    ringColor: '#EAB308',
    hasMoon: false,
    roughness: 0.72,
    metalness: 0.38,
    portfolioSummary: 'نماذج السير الذاتية ATS والمواقع الإلكترونية التفاعلية المصممة باحترافية:',
    galleryImages: [
      {
        id: 'biz-joycraft-clay-website',
        src: '/assets/aistudio/Screenshot_20261215_002519_com_android_chrome_ChromeTabbedActivity_ce5de692.jpg',
        title: 'موقع استوديو Joy Craft التفاعلي (3D Claymorphism)',
        description:
          'موقع عربي تفاعلي متكامل بتصميم 3D Claymorphism ولوحة تحكم وربط مباشر مع واتساب',
        url: 'https://joy-craft.pages.dev/',
        ctaLabel: 'زيارة الموقع',
      },
      {
        id: 'biz-jordan-trails-website',
        src: '/assets/aistudio/1797724376019_2c75c315.jpg',
        title: 'موقع Jordan Trails التفاعلي',
        description:
          'تجربة سياحية تفاعلية ثنائية اللغة لرحلات الأردن مع حجز فوري عبر واتساب.',
        url: 'https://jordan-trails.pages.dev/',
        ctaLabel: 'زيارة الموقع',
      },
    ],
    cvSamples: [
      {
        id: 'cv-sample-1',
        src: '/assets/aistudio/Screenshot_20261215_002757_com_hihonor_hnoffice_PDFPhoneActivity1_5fcd8001.jpg',
        title: 'نموذج سيرة ذاتية احترافية 1',
      },
      {
        id: 'cv-sample-2',
        src: '/assets/aistudio/Screenshot_20261215_002838_com_hihonor_hnoffice_PDFPhoneActivity0_516276b1.jpg',
        title: 'نموذج 2',
      },
      {
        id: 'cv-sample-3',
        src: '/assets/aistudio/Screenshot_20261215_002906_com_hihonor_hnoffice_PDFPhoneActivity1_ab4ad93d.jpg',
        title: 'نموذج 3',
      },
      {
        id: 'cv-sample-4',
        src: '/assets/aistudio/Screenshot_20261215_002740_com_hihonor_hnoffice_PDFPhoneActivity0_f08a8fe2.jpg',
        title: 'نموذج 4',
      },
    ],
    portfolioWorks: [
      {
        id: 'biz-ats-bilingual',
        title: 'سيرة ذاتية ATS ثنائية اللغة (عربي / إنجليزي)',
        subtitle: 'تنسيق ذكي متوافق مع بوابات التوظيف العالمية + صياغة الكلمات المفتاحية',
        badge: 'ATS 95%+',
        accentFrom: '#F59E0B',
        accentTo: '#92400E',
        category: 'تطوير مهني',
      },
      {
        id: 'biz-3d-clay-site',
        title: 'مواقع 3D Claymorphism تفاعلية',
        subtitle: 'تجارب ويب ثلاثية الأبعاد سريعة الاستجابة تبرز هوية مشروعك بأسلوب مبهر',
        badge: '3D Web',
        accentFrom: '#D4AF37',
        accentTo: '#78350F',
        category: 'تطوير مواقع',
      },
      {
        id: 'biz-linkedin-kit',
        title: 'حزمة الهوية المهنية و LinkedIn',
        subtitle: 'إعادة كتابة النبذة الاحترافية وتصميم غلاف وبورتفوليو تعريفي متكامل',
        badge: 'باقة شاملة',
        accentFrom: '#FBBF24',
        accentTo: '#B45309',
        category: 'حضور رقمي',
      },
    ],
  },
  {
    id: 'cinema',
    name: 'كوكب السينما',
    service: 'فيديوهات الذكاء الاصطناعي الترويجية',
    tagline: 'أفكارك تتحول إلى مشاهد سينمائية',
    description:
      'إنتاج فيديوهات إعلانية وترويجية مبهرة مدعومة بأحدث تقنيات الذكاء الاصطناعي، مع إخراج بصري متكامل وتعليق صوتي احترافي ومؤثرات تحاكي الاستوديوهات.',
    highlights: [
      'مشاهد إبداعية عالية الجودة بالذكاء الاصطناعي',
      'تعليق صوتي احترافي وموسيقى تصويرية متناغمة',
      'مونتاج مهيأ لمنصات انستغرام وتيك توك ويوتيوب',
    ],
    deliverables: 'فيديو بدقة 4K / HD · مقاسات طولية وعرضية · مؤثرات صوتية',
    whatsappText: 'فيديوهات الذكاء الاصطناعي الترويجية',
    primaryColor: '#A855F7',
    secondaryColor: '#581C87',
    highlightColor: '#F3E8FF',
    rimColor: '#D8B4FE',
    textureKind: 'violet_moon',
    radius: 1.06,
    spiralPos: [0.2, -6.3, 4.4],
    orbitRadius: 9.8,
    orbitSpeed: 0.24,
    initialAngle: 4.72,
    orbitTiltX: 0.07,
    orbitTiltZ: -0.05,
    axialTilt: 0.16,
    rotationSpeed: 0.22,
    hasRing: false,
    hasMoon: true,
    moonColor: '#F3E8FF',
    roughness: 0.48,
    metalness: 0.22,
    portfolioSummary: 'أحدث إنتاجات الريلز والإعلانات السينمائية المدعومة بالذكاء الاصطناعي:',
    galleryImages: [
      {
        id: 'cinema-reel-1',
        src: '/assets/aistudio/Screenshot_20261214_224724513_40fb3776.jpg',
        title: 'فيديو اعلاني',
        url: 'https://www.instagram.com/reel/DgdeLUdPUfo/?bqrl=MTdyZHkzZnlhaHZ4cw==',
      },
      {
        id: 'cinema-reel-2',
        src: '/assets/aistudio/Screenshot_20261214_223408685_cfc49cef.jpg',
        title: 'دفتر تلوين',
        url: 'https://www.instagram.com/reel/DgvwaOeNJIY/?lqvp=MWs5NW5jaGRlZXYxYw==',
      },
      {
        id: 'cinema-reel-3',
        src: '/assets/aistudio/Screenshot_20261214_224705406_bf9f3a5f.jpg',
        title: 'فيديو اعلاني',
        url: 'https://www.instagram.com/reel/Dg8OW9SNF6g/?bqrl=Y2lvaTlwZDlya3Zu',
      },
      {
        id: 'cinema-reel-4',
        src: '/assets/aistudio/1795026083414_ae56a780.jpg',
        title: 'فيديو نشاط مدرسي',
        url: 'https://www.instagram.com/reel/Df5OMYlvigl/?lqvp=MWg2djNwdHc0ZXllag==',
      },
    ],
    portfolioWorks: [
      {
        id: 'cinema-brand-reel',
        title: 'ريل تعريفي سينمائي للعلامات التجارية',
        subtitle: 'إخراج بصري خيالي 3D + تعليق صوتي عربي فصيح وإيقاع سريع',
        badge: 'AI Brand Reel',
        accentFrom: '#A855F7',
        accentTo: '#6B21A8',
        category: 'إعلان تجاري',
      },
      {
        id: 'cinema-product-launch',
        title: 'فيديو إطلاق منتج بتأثيرات كونية',
        subtitle: 'لقطات ماكرو وإضاءة استوديو بالذكاء الاصطناعي بمقاس 9:16 و 16:9',
        badge: '4K Motion',
        accentFrom: '#C084FC',
        accentTo: '#581C87',
        category: 'تسويق رقمي',
      },
      {
        id: 'cinema-story-trailer',
        title: 'إعلان تشويقي للكتب والقصص',
        subtitle: 'تحريك شخصيات القصة وتحويلها إلى تريلر جذاب لوسائل التواصل',
        badge: 'تريلر قصصي',
        accentFrom: '#8B5CF6',
        accentTo: '#4C1D95',
        category: 'نشر ومحتوى',
      },
    ],
  },
];

export const ALL_CELESTIAL_BODIES: PlanetConfig[] = [HUB_PLANET, ...SERVICE_PLANETS];
