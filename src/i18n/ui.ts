import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TemplateKey } from '../types/cv';

/*
 * Text for the app interface (buttons, form labels, messages). Separate from the CV language in
 * i18n/{en,id}.ts, which controls what is printed on the CV itself.
 */

export type UiLang = 'en' | 'id';

const en = {
  app: { edit: 'Edit', preview: 'Preview', editor: 'Editor', view: 'View' },
  welcome: {
    tagline: 'Fill in a form, see your CV update live, and export it to PDF.',
    startBlank: 'Start blank',
    useSample: 'Use sample',
    privacy: 'Your data stays in this browser. Nothing is uploaded.',
    source: 'Source code on GitHub',
  },
  toolbar: {
    import: 'Import',
    importTitle: 'Import a CV from a JSON file',
    exportJson: 'Export JSON',
    exportJsonTitle: 'Download a JSON backup',
    print: 'Print',
    printTitle: 'Print, or choose "Save as PDF" in the dialog. Best for scripts the PDF fonts do not cover.',
    download: 'Download',
    downloadTitle: 'Download the CV as a PDF file',
    pdfError: 'Could not create the PDF. Try "Print" instead and choose "Save as PDF".',
    importFailed: 'Import failed:',
    dismiss: 'Dismiss',
    language: 'Interface language',
    theme: { system: 'Theme: system', light: 'Theme: light', dark: 'Theme: dark' },
  },
  switcher: {
    switchCv: 'Switch CV',
    yourCvs: (n: number) => `Your CVs (${n})`,
    untitled: 'Untitled CV',
    noName: 'No name',
    newBlank: 'New blank CV',
    newSample: 'New from sample',
    duplicate: 'Duplicate this CV',
    delete: 'Delete this CV',
    confirmDelete: (name: string) => `Delete "${name}"? This cannot be undone. Export it as JSON first if you want a backup.`,
  },
  sections: {
    design: 'Design',
    personal: 'Personal info',
    summary: 'Summary',
    experience: 'Experience',
    education: 'Education',
    skills: 'Skills',
    projects: 'Projects',
    certifications: 'Certifications',
    languages: 'Languages',
  },
  fields: {
    fullName: 'Full name',
    headline: 'Headline',
    headlinePh: 'e.g. Senior Software Engineer',
    email: 'Email',
    phone: 'Phone',
    location: 'Location',
    locationPh: 'City, Country',
    links: 'Links',
    label: 'Label',
    url: 'URL',
    summary: 'Professional summary',
    summaryHint: '2–4 sentences about your experience, strengths, and what you are looking for.',
    position: 'Position',
    company: 'Company',
    start: 'Start',
    end: 'End',
    endPresent: 'End: Present',
    currentlyWork: 'I currently work here',
    highlights: 'Highlights',
    highlightsHint: 'One achievement per line. Start with a verb and include numbers where you can.',
    institution: 'Institution',
    degree: 'Degree',
    degreePh: 'e.g. B.Sc.',
    fieldOfStudy: 'Field of study',
    gpa: 'GPA (optional)',
    group: 'Group',
    groupPh: 'e.g. Languages',
    skills: 'Skills',
    commaHint: 'Separate with commas.',
    level: 'Level (optional)',
    levelNone: 'Not shown',
    levelBasic: '1 – Basic',
    levelGood: '3 – Good',
    levelExpert: '5 – Expert',
    levelHint: 'Shown as a bar in Wave and as dots in Ribbon.',
    name: 'Name',
    urlOptional: 'URL (optional)',
    description: 'Description',
    technologies: 'Technologies',
    issuer: 'Issuer',
    date: 'Date',
    credentialUrl: 'Credential URL (optional)',
    language: 'Language',
    fluency: 'Fluency',
    fluencyPh: 'Native, Fluent, Basic…',
    add: {
      link: 'Add link',
      experience: 'Add experience',
      education: 'Add education',
      skill: 'Add skill group',
      project: 'Add project',
      certification: 'Add certification',
      language: 'Add language',
    },
    empty: {
      experience: 'No work experience yet.',
      education: 'No education yet.',
      skills: 'No skills yet.',
      projects: 'No projects yet.',
      certifications: 'No certifications yet.',
    },
  },
  list: { untitled: 'Untitled', drag: 'Drag to reorder', remove: 'Remove' },
  photo: {
    label: 'Photo (optional)',
    upload: 'Upload',
    change: 'Change',
    remove: 'Remove',
    profile: 'Profile',
    notImage: 'Choose an image file.',
    tooLarge: 'Image is too large (max 15 MB).',
    unreadable: 'Could not read this image.',
  },
  design: {
    cvName: 'CV name',
    cvNamePh: 'e.g. Backend roles 2026',
    cvNameHint: 'Only shown in the CV list, not on the CV.',
    template: 'Template',
    accent: 'Accent color',
    accentLabel: (color: string) => `Accent ${color}`,
    custom: 'Custom',
    font: 'Font',
    paper: 'Paper size',
    fontSize: 'Font size',
    lineSpacing: 'Line spacing',
    cvLanguage: 'CV language',
    cvLanguageHint: 'Translates headings, months, and “Present” on the CV.',
    sections: 'Sections',
    sectionsHint: 'Drag to reorder, click the eye to hide.',
    sidebarHint: ' Sections marked “side” stay in the side column for this template.',
    side: 'side',
    show: (name: string) => `Show ${name}`,
    hide: (name: string) => `Hide ${name}`,
    drag: (name: string) => `Drag to reorder ${name}`,
  },
  templates: {
    classic: 'Single column, safest for ATS',
    modern: 'Two columns with a tinted sidebar',
    minimal: 'Light type, labels in the margin',
    timeline: 'Dark sidebar, experience as a timeline',
    bold: 'Big name and headings on a tinted page',
    wave: 'Dark page, curved header, skill bars',
    creative: 'Vertical headings, accent band, dark panel',
    frame: 'White card in a dark frame, skill bars',
    slate: 'Dark sidebar with accent diagonal',
    studio: 'Photo-topped dark column, warm page',
    arch: 'Round photo, serif type, arch panel',
    executive: 'Formal serif, centered, ATS-friendly',
    tiles: 'White cards on gray, skill pills',
    terminal: 'Code-editor look for developers',
    ribbon: 'Ribbon headings, skill dots',
  } satisfies Record<TemplateKey, string>,
  preview: { zoomIn: 'Zoom in', zoomOut: 'Zoom out', actualSize: 'Actual size (100%)', fit: 'Fit to width' },
  update: { newVersion: 'A new version is available.', reload: 'Reload', offline: 'Ready to work offline.', dismiss: 'Dismiss' },
  errors: {
    email: 'Enter a valid email address',
    url: 'Enter a full URL, e.g. https://example.com',
    yearMonth: 'Use the YYYY-MM format',
    invalidJson: 'The file is not valid JSON.',
    newerVersion: (v: number) => `This file was made by a newer version of the app (format v${v}).`,
    invalidCv: (details: string) => `This is not a valid CV file. ${details}`,
  },
};

export type UiDict = typeof en;

const id: UiDict = {
  app: { edit: 'Edit', preview: 'Pratinjau', editor: 'Editor', view: 'Tampilan' },
  welcome: {
    tagline: 'Isi formulir, lihat CV berubah secara langsung, lalu ekspor ke PDF.',
    startBlank: 'Mulai kosong',
    useSample: 'Pakai contoh',
    privacy: 'Data Anda tetap di browser ini. Tidak ada yang diunggah.',
    source: 'Kode sumber di GitHub',
  },
  toolbar: {
    import: 'Impor',
    importTitle: 'Impor CV dari file JSON',
    exportJson: 'Ekspor JSON',
    exportJsonTitle: 'Unduh cadangan JSON',
    print: 'Cetak',
    printTitle: 'Cetak, atau pilih "Save as PDF" di dialog. Cocok untuk huruf yang tidak didukung font PDF.',
    download: 'Unduh',
    downloadTitle: 'Unduh CV sebagai file PDF',
    pdfError: 'Gagal membuat PDF. Coba "Cetak" lalu pilih "Save as PDF".',
    importFailed: 'Impor gagal:',
    dismiss: 'Tutup',
    language: 'Bahasa antarmuka',
    theme: { system: 'Tema: ikuti sistem', light: 'Tema: terang', dark: 'Tema: gelap' },
  },
  switcher: {
    switchCv: 'Ganti CV',
    yourCvs: (n: number) => `CV Anda (${n})`,
    untitled: 'CV tanpa judul',
    noName: 'Tanpa nama',
    newBlank: 'CV kosong baru',
    newSample: 'Baru dari contoh',
    duplicate: 'Duplikat CV ini',
    delete: 'Hapus CV ini',
    confirmDelete: (name: string) => `Hapus "${name}"? Tindakan ini tidak bisa dibatalkan. Ekspor ke JSON dulu jika ingin menyimpan cadangan.`,
  },
  sections: {
    design: 'Desain',
    personal: 'Data pribadi',
    summary: 'Ringkasan',
    experience: 'Pengalaman kerja',
    education: 'Pendidikan',
    skills: 'Keahlian',
    projects: 'Proyek',
    certifications: 'Sertifikasi',
    languages: 'Bahasa',
  },
  fields: {
    fullName: 'Nama lengkap',
    headline: 'Jabatan / profesi',
    headlinePh: 'mis. Senior Software Engineer',
    email: 'Email',
    phone: 'Telepon',
    location: 'Lokasi',
    locationPh: 'Kota, Negara',
    links: 'Tautan',
    label: 'Label',
    url: 'URL',
    summary: 'Ringkasan profesional',
    summaryHint: '2–4 kalimat tentang pengalaman, keunggulan, dan posisi yang Anda cari.',
    position: 'Posisi',
    company: 'Perusahaan',
    start: 'Mulai',
    end: 'Selesai',
    endPresent: 'Selesai: Sekarang',
    currentlyWork: 'Saya masih bekerja di sini',
    highlights: 'Pencapaian',
    highlightsHint: 'Satu pencapaian per baris. Awali dengan kata kerja dan sertakan angka jika bisa.',
    institution: 'Institusi',
    degree: 'Gelar',
    degreePh: 'mis. S.Kom.',
    fieldOfStudy: 'Jurusan',
    gpa: 'IPK (opsional)',
    group: 'Kelompok',
    groupPh: 'mis. Bahasa pemrograman',
    skills: 'Keahlian',
    commaHint: 'Pisahkan dengan koma.',
    level: 'Tingkat (opsional)',
    levelNone: 'Tidak ditampilkan',
    levelBasic: '1 – Dasar',
    levelGood: '3 – Baik',
    levelExpert: '5 – Ahli',
    levelHint: 'Ditampilkan sebagai bar di Wave dan titik di Ribbon.',
    name: 'Nama',
    urlOptional: 'URL (opsional)',
    description: 'Deskripsi',
    technologies: 'Teknologi',
    issuer: 'Penerbit',
    date: 'Tanggal',
    credentialUrl: 'URL kredensial (opsional)',
    language: 'Bahasa',
    fluency: 'Kemampuan',
    fluencyPh: 'Penutur asli, Fasih, Dasar…',
    add: {
      link: 'Tambah tautan',
      experience: 'Tambah pengalaman',
      education: 'Tambah pendidikan',
      skill: 'Tambah kelompok keahlian',
      project: 'Tambah proyek',
      certification: 'Tambah sertifikasi',
      language: 'Tambah bahasa',
    },
    empty: {
      experience: 'Belum ada pengalaman kerja.',
      education: 'Belum ada pendidikan.',
      skills: 'Belum ada keahlian.',
      projects: 'Belum ada proyek.',
      certifications: 'Belum ada sertifikasi.',
    },
  },
  list: { untitled: 'Tanpa judul', drag: 'Seret untuk mengubah urutan', remove: 'Hapus' },
  photo: {
    label: 'Foto (opsional)',
    upload: 'Unggah',
    change: 'Ganti',
    remove: 'Hapus',
    profile: 'Profil',
    notImage: 'Pilih file gambar.',
    tooLarge: 'Gambar terlalu besar (maks. 15 MB).',
    unreadable: 'Gambar ini tidak bisa dibaca.',
  },
  design: {
    cvName: 'Nama CV',
    cvNamePh: 'mis. Lamaran backend 2026',
    cvNameHint: 'Hanya tampil di daftar CV, tidak di CV.',
    template: 'Template',
    accent: 'Warna aksen',
    accentLabel: (color: string) => `Aksen ${color}`,
    custom: 'Lainnya',
    font: 'Font',
    paper: 'Ukuran kertas',
    fontSize: 'Ukuran huruf',
    lineSpacing: 'Jarak baris',
    cvLanguage: 'Bahasa CV',
    cvLanguageHint: 'Menerjemahkan judul bagian, nama bulan, dan “Sekarang” di CV.',
    sections: 'Bagian',
    sectionsHint: 'Seret untuk mengubah urutan, klik ikon mata untuk menyembunyikan.',
    sidebarHint: ' Bagian bertanda “samping” tetap di kolom samping untuk template ini.',
    side: 'samping',
    show: (name: string) => `Tampilkan ${name}`,
    hide: (name: string) => `Sembunyikan ${name}`,
    drag: (name: string) => `Seret untuk mengubah urutan ${name}`,
  },
  templates: {
    classic: 'Satu kolom, paling aman untuk ATS',
    modern: 'Dua kolom dengan sidebar berwarna',
    minimal: 'Huruf tipis, label di margin',
    timeline: 'Sidebar gelap, pengalaman berupa timeline',
    bold: 'Nama dan judul besar di halaman berwarna',
    wave: 'Halaman gelap, header melengkung, bar keahlian',
    creative: 'Judul vertikal, pita aksen, panel gelap',
    frame: 'Kartu putih dalam bingkai gelap',
    slate: 'Sidebar gelap dengan diagonal aksen',
    studio: 'Kolom gelap berfoto, halaman hangat',
    arch: 'Foto bulat, huruf serif, panel lengkung',
    executive: 'Serif formal, rata tengah, ramah ATS',
    tiles: 'Kartu putih di latar abu-abu',
    terminal: 'Tampilan editor kode untuk developer',
    ribbon: 'Judul berbentuk pita, titik keahlian',
  },
  preview: { zoomIn: 'Perbesar', zoomOut: 'Perkecil', actualSize: 'Ukuran asli (100%)', fit: 'Sesuaikan lebar' },
  update: { newVersion: 'Versi baru tersedia.', reload: 'Muat ulang', offline: 'Siap dipakai offline.', dismiss: 'Tutup' },
  errors: {
    email: 'Masukkan alamat email yang valid',
    url: 'Masukkan URL lengkap, mis. https://example.com',
    yearMonth: 'Gunakan format YYYY-MM',
    invalidJson: 'File ini bukan JSON yang valid.',
    newerVersion: (v: number) => `File ini dibuat oleh versi aplikasi yang lebih baru (format v${v}).`,
    invalidCv: (details: string) => `Ini bukan file CV yang valid. ${details}`,
  },
};

const DICTS: Record<UiLang, UiDict> = { en, id };

export const UI_LANGS: { key: UiLang; short: string; label: string }[] = [
  { key: 'en', short: 'EN', label: 'English' },
  { key: 'id', short: 'ID', label: 'Bahasa Indonesia' },
];

function detectLang(): UiLang {
  if (typeof navigator === 'undefined') return 'en';
  return navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en';
}

export type Theme = 'system' | 'light' | 'dark';

interface UiState {
  lang: UiLang;
  theme: Theme;
  setLang: (lang: UiLang) => void;
  setTheme: (theme: Theme) => void;
}

/** Interface language and theme, remembered per browser (separate from the CV data). */
export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      lang: detectLang(),
      theme: 'system',
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'cv-generator-ui' },
  ),
);

export function useUi(): UiDict {
  return DICTS[useUiStore((s) => s.lang)];
}

export function getUi(): UiDict {
  return DICTS[useUiStore.getState().lang];
}

/** Schema validation messages are English keys; this maps them to the interface language. */
export function translateError(t: UiDict, message: string | undefined): string | undefined {
  if (!message) return message;
  const map: Record<string, string> = {
    [en.errors.email]: t.errors.email,
    [en.errors.url]: t.errors.url,
    [en.errors.yearMonth]: t.errors.yearMonth,
  };
  return map[message] ?? message;
}
