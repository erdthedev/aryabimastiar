// Default website content + the schema that drives the admin editor.
// Anything saved from the admin dashboard (table `site_content`) overrides these defaults.

export const defaultContent = {
  site: {
    brand: 'Arya Bimastiar',
    footerName: 'Arya Bimastiar · Commis Pastry',
    footerRights: 'Arya Bimastiar. All rights reserved.'
  },
  hero: {
    eyebrow: 'Commis Pastry · Abu Dhabi, UAE',
    name: 'Arya Bimastiar',
    role: 'Pastry Commis at Sheraton Abu Dhabi Hotel & Resort',
    lead: 'Dedicated pastry commis with experience in international hotel kitchens, including Sheraton Abu Dhabi and Grand Hyatt Jakarta. Skilled in pastry production, French pastry techniques, laminated dough, cake and dessert preparation, and food presentation—committed to quality, consistency, food safety, and kitchen hygiene.',
    primaryButton: 'Get in Touch',
    secondaryButton: 'Explore Pastry Gallery',
    note: 'French Pastry · Laminated Dough · Cake & Dessert Preparation',
    photoUrl: '',
    cardTop: 'Pastry & Bakery Atelier Study',
    cardTitle: 'Precision in Layer, Texture & Finish',
    cardSub: 'French Pastry · Laminated Dough · Cakes · Plating',
    cardFoot: 'Editorial illustration — replaceable with real pastry photography',
    cardCaption: 'Craft Focus: French Desserts & Hotel Pastry',
    cardPlace: 'Abu Dhabi'
  },
  about: {
    label: '01 / About Me',
    heading: 'From Jakarta to Abu Dhabi',
    body: 'My journey in pastry began in Indonesia, where I studied Hospitality – Food & Beverage Product (Pastry) at Duta Samudera Indonesia (DSI) in 2023 and joined **Grand Hyatt Jakarta** as a Pastry Commis III from 2023 to 2024. Supporting daily pastry kitchen activities and dessert plating gave me a solid foundation in professional pastry techniques and dessert production.\n\nSince 2025, I have continued my career as a Pastry Commis at **Sheraton Abu Dhabi Hotel & Resort** in Abu Dhabi, United Arab Emirates, assisting in the preparation of cakes, desserts, pastries, and bakery products and supporting senior chefs in daily operations. In April 2026, I was honoured with the **Heart of House Award**.\n\nI am passionate about **French pastry** and value quiet precision: working with laminated dough, preparing cakes and desserts, and presenting them with care—while upholding strict **HACCP**, food safety, and kitchen hygiene standards. I am a motivated team player with a strong willingness to learn and grow in the hospitality industry.'
  },
  experience: {
    label: '02 / Experience',
    heading: 'Kitchen & Hospitality Experience',
    items: [
      { title: 'Pastry Commis', company: 'Sheraton Abu Dhabi Hotel & Resort · Abu Dhabi, United Arab Emirates', period: '2025 – Present',
        responsibilities: ['Assist in preparing cakes, desserts, pastries, and bakery products.', 'Support senior chefs in daily pastry kitchen operations.', 'Maintain kitchen cleanliness and comply with food safety and hygiene standards.', 'Ensure consistency and quality in pastry preparation.'],
        contributions: ['Recognized with the Heart of House Award at Sheraton Abu Dhabi Resort (April 2026).'],
        skills: ['Cakes & Desserts', 'Pastry Preparation', 'Food Safety & Hygiene', 'Consistency & Quality', 'Senior Chef Support'] },
      { title: 'Pastry Commis III', company: 'Grand Hyatt Jakarta · Jakarta, Indonesia', period: '2023 – 2024',
        responsibilities: ['Developed foundational pastry techniques and dessert production skills.', 'Assisted with dessert plating and presentation.', 'Supported daily pastry kitchen activities.', 'Followed professional kitchen safety and hygiene standards.'],
        contributions: [],
        skills: ['Foundational Pastry Techniques', 'Dessert Production', 'Plating & Presentation', 'Kitchen Safety & Hygiene'] }
    ]
  },
  expertise: {
    label: '03 / Expertise',
    heading: 'Pastry Craft & Kitchen Capabilities',
    intro: 'Organized around the skills and competencies listed in Arya’s CV and his hotel kitchen experience.',
    items: [
      { title: 'Pastry & Bakery Craft', desc: 'Hands-on pastry production in international hotel kitchens, with attention to technique, finish, and consistency.', points: ['Pastry production', 'French pastry', 'Laminated dough', 'Cake & dessert preparation', 'Plating & presentation'] },
      { title: 'Food Preparation & Kitchen Operations', desc: 'Reliable daily support of senior chefs and pastry kitchen operations.', points: ['Food preparation', 'Supporting senior chefs in daily operations', 'Consistency and quality in pastry preparation', 'Daily pastry kitchen activities'] },
      { title: 'Food Safety & Hygiene', desc: 'Consistent adherence to food safety standards, backed by formal HACCP training and certificate.', points: ['HACCP certificate', 'Food Safety & HACCP training', 'Kitchen cleanliness and hygiene standards'] },
      { title: 'Teamwork & Professional Strengths', desc: 'A motivated team player with a strong willingness to learn and grow within the hospitality industry.', points: ['Teamwork', 'Attention to detail', 'Willingness to learn and develop', 'Languages: English, Bahasa Indonesia'] }
    ]
  },
  gallery: {
    label: '04 / Pastry Gallery',
    heading: 'Craft & Production Showcase',
    intro: 'Editorial visual studies representing Arya’s core pastry focus areas. These illustrative artwork frames can be swapped directly with Arya’s real work photographs.',
    note: 'The artwork frames below illustrate the skills listed in Arya’s CV and are designed so real photographs from his work can be dropped in easily.',
    items: [
      { cat: 'French Pastry', title: 'Laminated Dough', desc: 'Laminated dough preparation as part of French pastry production in a hotel kitchen.', frame: 'Laminated Layers & Fold', art: 'laminated', image: '' },
      { cat: 'French Pastry', title: 'French Pastry', desc: 'French pastry techniques applied with consistency and attention to detail.', frame: 'Crisp Pastry & Filling', art: 'tart', image: '' },
      { cat: 'Cakes & Desserts', title: 'Cake & Dessert Preparation', desc: 'Cakes, desserts, and bakery products prepared to daily hotel production standards.', frame: 'Cake & Dessert Preparation', art: 'mousse', image: '' },
      { cat: 'Plating & Kitchen', title: 'Plating & Presentation', desc: 'Dessert plating and presentation with a clean, refined finish.', frame: 'Plating & Presentation', art: 'plated', image: '' },
      { cat: 'Plating & Kitchen', title: 'Daily Kitchen Support', desc: 'Supporting senior chefs and daily pastry kitchen activities.', frame: 'Daily Pastry Kitchen Support', art: 'buffet', image: '' },
      { cat: 'Cakes & Desserts', title: 'Quality & Consistency', desc: 'Consistent quality in pastry preparation under food safety and hygiene standards.', frame: 'Quality & Consistency', art: 'banquet', image: '' }
    ]
  },
  achievements: {
    label: '05 / Achievements',
    heading: 'Standards, Milestones & Credentials',
    items: [
      { tag: 'Award · Sheraton Abu Dhabi Resort · April 2026', title: 'Heart of House Award', desc: 'Awarded at Sheraton Abu Dhabi Resort in April 2026.' },
      { tag: 'Certification', title: 'HACCP Certificate', desc: 'HACCP certificate listed in Arya’s CV.' },
      { tag: 'Training', title: 'Food Safety & HACCP', desc: 'Training in food safety and HACCP.' }
    ]
  },
  education: {
    label: '06 / Education',
    heading: 'Education & Training',
    items: [
      { tag: '2023', title: 'Hospitality – Food & Beverage Product (Pastry)', desc: 'Duta Samudera Indonesia (DSI)' },
      { tag: '2020 – 2023', title: 'Senior High School – Science / Social Studies', desc: 'SMA N 1 Bangun Rejo' }
    ]
  },
  contact: {
    label: '07 / Contact',
    heading: 'Professional Inquiries',
    intro: 'Available for hospitality, hotel, resort, and culinary team connections. Reach out directly via email or LinkedIn.',
    button: 'Email Arya Bimastiar',
    email: 'aryanandasptra@gmail.com',
    phone: '+971 50-425-3903',
    location: 'Al Zahiyah, Abu Dhabi, United Arab Emirates',
    linkedin: 'https://www.linkedin.com/in/arya-bimastiar-a1b428297',
    channelsTitle: 'Additional channels — to be completed',
    channels: [
      { name: 'Instagram', value: '' },
      { name: 'YouTube', value: '' },
      { name: 'Twitter / X', value: '' },
      { name: 'TikTok', value: '' }
    ]
  }
}

export function mergeContent(rows) {
  const out = {}
  for (const key of Object.keys(defaultContent)) {
    const saved = rows?.find(r => r.key === key)?.value
    out[key] = { ...defaultContent[key], ...(saved && typeof saved === 'object' ? saved : {}) }
  }
  return out
}

// ---- admin editor schema ----
const text = (key, label, extra = {}) => ({ key, label, type: 'text', ...extra })
const area = (key, label, extra = {}) => ({ key, label, type: 'textarea', ...extra })
const lines = (key, label, help) => ({ key, label, type: 'lines', help: help || 'Satu baris = satu poin.' })
const image = (key, label, help) => ({ key, label, type: 'image', help })
const list = (key, label, itemTitle, fields, blank) => ({ key, label, type: 'list', itemTitle, fields, blank })

export const artOptions = [
  ['laminated', 'Laminated dough'], ['tart', 'Tart / pastry shell'], ['mousse', 'Mousse / dome'],
  ['plated', 'Plated dessert'], ['buffet', 'Buffet / prep'], ['banquet', 'Banquet / table']
]

export const sections = [
  { id: 'hero', title: 'Beranda (Hero)', icon: '◐', desc: 'Bagian paling atas website: nama, jabatan, deskripsi singkat, tombol, dan kartu foto di sebelah kanan.', fields: [
    text('eyebrow', 'Teks kecil di atas nama'), text('name', 'Nama'), text('role', 'Jabatan (teks miring)'),
    area('lead', 'Deskripsi singkat', { rows: 5 }),
    text('primaryButton', 'Teks tombol utama'), text('secondaryButton', 'Teks tombol kedua'), text('note', 'Catatan kecil di bawah tombol'),
    image('photoUrl', 'Foto kartu hero', 'Opsional. Kalau diisi, foto ini menggantikan ilustrasi pastry. Disarankan foto potret (rasio sekitar 7:8).'),
    text('cardTop', 'Kartu — judul kecil atas'), text('cardTitle', 'Kartu — judul utama'), text('cardSub', 'Kartu — subjudul'),
    text('cardFoot', 'Kartu — teks bawah (hanya tampil pada ilustrasi)'), text('cardCaption', 'Keterangan di bawah kartu (kiri)'), text('cardPlace', 'Keterangan di bawah kartu (kanan)')
  ] },
  { id: 'about', title: 'Tentang (About Me)', icon: '◑', desc: 'Judul dan cerita perkenalan.', fields: [
    text('label', 'Label section'), text('heading', 'Judul'),
    area('body', 'Isi cerita', { rows: 14, help: 'Pisahkan paragraf dengan satu baris kosong. Bungkus kata dengan **dua bintang** untuk menebalkan.' })
  ] },
  { id: 'experience', title: 'Pengalaman', icon: '◒', desc: 'Riwayat pekerjaan.', fields: [
    text('label', 'Label section'), text('heading', 'Judul'),
    list('items', 'Daftar pengalaman', 'title', [
      text('title', 'Posisi'), text('company', 'Perusahaan · lokasi'), text('period', 'Periode (mis. 2025 – Present)'),
      lines('responsibilities', 'Tanggung jawab'), lines('contributions', 'Kontribusi utama', 'Satu baris = satu poin. Kosongkan jika tidak ada.'), lines('skills', 'Skill (tag)', 'Satu baris = satu tag.')
    ], { title: '', company: '', period: '', responsibilities: [], contributions: [], skills: [] })
  ] },
  { id: 'expertise', title: 'Keahlian (Expertise)', icon: '◓', desc: 'Kartu kemampuan.', fields: [
    text('label', 'Label section'), text('heading', 'Judul'), area('intro', 'Kalimat pengantar', { rows: 2 }),
    list('items', 'Kartu keahlian', 'title', [text('title', 'Judul kartu'), area('desc', 'Deskripsi', { rows: 3 }), lines('points', 'Poin-poin')], { title: '', desc: '', points: [] })
  ] },
  { id: 'gallery', title: 'Galeri', icon: '◔', desc: 'Karya pastry. Isi kolom foto agar ilustrasi diganti foto asli.', fields: [
    text('label', 'Label section'), text('heading', 'Judul'), area('intro', 'Kalimat pengantar', { rows: 3 }), area('note', 'Catatan galeri (kotak abu-abu)', { rows: 2, help: 'Kosongkan untuk menyembunyikan kotak catatan.' }),
    list('items', 'Karya', 'title', [
      image('image', 'Foto karya', 'Kosongkan untuk memakai ilustrasi.'), text('title', 'Nama karya'), text('cat', 'Kategori (dipakai untuk filter)'), area('desc', 'Deskripsi', { rows: 3 }),
      text('frame', 'Judul bingkai ilustrasi'), { key: 'art', label: 'Gambar ilustrasi', type: 'select', options: artOptions }
    ], { image: '', title: '', cat: '', desc: '', frame: '', art: 'plated' })
  ] },
  { id: 'achievements', title: 'Pencapaian', icon: '◕', desc: 'Award, sertifikat, dan pelatihan.', fields: [
    text('label', 'Label section'), text('heading', 'Judul'),
    list('items', 'Daftar pencapaian', 'title', [text('tag', 'Label kecil'), text('title', 'Judul'), area('desc', 'Deskripsi', { rows: 3 })], { tag: '', title: '', desc: '' })
  ] },
  { id: 'education', title: 'Pendidikan', icon: '●', desc: 'Pendidikan dan pelatihan.', fields: [
    text('label', 'Label section'), text('heading', 'Judul'),
    list('items', 'Daftar pendidikan', 'title', [text('tag', 'Tahun / label kecil'), text('title', 'Jurusan / jenjang'), text('desc', 'Institusi')], { tag: '', title: '', desc: '' })
  ] },
  { id: 'contact', title: 'Kontak', icon: '✉', desc: 'Email, telepon, lokasi, dan media sosial.', fields: [
    text('label', 'Label section'), text('heading', 'Judul'), area('intro', 'Kalimat pengantar', { rows: 3 }), text('button', 'Teks tombol email'),
    text('email', 'Email'), text('phone', 'Nomor telepon'), text('location', 'Lokasi'), text('linkedin', 'Link LinkedIn'),
    text('channelsTitle', 'Judul kotak kanal tambahan', { help: 'Kosongkan untuk menyembunyikan kotak kanal tambahan.' }),
    list('channels', 'Kanal tambahan (Instagram, YouTube, dll.)', 'name', [text('name', 'Nama'), text('value', 'Link / username', { help: 'Kosongkan = tampil "To be added".' })], { name: '', value: '' })
  ] },
  { id: 'site', title: 'Brand & Footer', icon: '✦', desc: 'Nama di navbar dan teks footer.', fields: [
    text('brand', 'Nama di navbar'), text('footerName', 'Footer — teks kiri'), text('footerRights', 'Footer — hak cipta (tahun otomatis)')
  ] }
]
