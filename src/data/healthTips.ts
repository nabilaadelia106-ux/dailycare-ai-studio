export type TipCategory =
  | 'Semua'
  | 'Minum Air Putih'
  | 'Pola Tidur'
  | 'Aktivitas Fisik'
  | 'Pola Hidup Sehat';

export interface HealthTip {
  id: string;
  category: Exclude<TipCategory, 'Semua'>;
  title: string;
  summary: string;
  readTime: string;
  steps: string[];
  highlightMetric: string;
}

export const HEALTH_TIPS: HealthTip[] = [
  {
    id: 'tip_water_1',
    category: 'Minum Air Putih',
    title: 'Aturan 1 Gelas Setiap Transisi Aktivitas',
    summary:
      'Alih-alih menunggu haus, biasakan minum segelas air putih setiap selesai satu kegiatan utama agar hidrasi terjaga merata sepanjang hari.',
    readTime: '3 mnt baca',
    highlightMetric: 'Target ideal: 2.000 ml / hari (~8 gelas)',
    steps: [
      'Minum 250–350 ml segera setelah bangun tidur untuk mengganti cairan yang hilang saat malam.',
      'Siapkan botol ukur 500 ml di meja belajar atau kerja agar mudah dipantau.',
      'Minum segelas air 20–30 menit sebelum makan siang dan makan malam.',
      'Perhatikan warna urine: kuning pucat menandakan hidrasi Anda berada pada kondisi baik.',
    ],
  },
  {
    id: 'tip_water_2',
    category: 'Minum Air Putih',
    title: 'Hidrasi Cerdas Saat Kuliah atau Kerja Padat',
    summary:
      'Dehidrasi ringan sering terasa seperti rasa mengantuk atau sulit berkonsentrasi. Pemenuhan cairan membantu menjaga kejernihan pikiran.',
    readTime: '2 mnt baca',
    highlightMetric: 'Dehidrasi 1–2% sudah menurunkan fokus harian',
    steps: [
      'Kurangi ketergantungan pada minuman manis kemasan atau kopi berlebihan di sore hari.',
      'Tambahkan irisan lemon, mentimun, atau daun mint jika ingin rasa segar alami tanpa gula.',
      'Bawa tumbler pribadi ke kampus atau kantor untuk mencatat asupan air lebih konsisten.',
    ],
  },
  {
    id: 'tip_sleep_1',
    category: 'Pola Tidur',
    title: 'Menjaga Jadwal Tidur & Bangun yang Konsisten',
    summary:
      'Ritme sirkadian tubuh bekerja paling baik ketika Anda tidur dan bangun pada jam yang relatif sama setiap hari, termasuk di akhir pekan.',
    readTime: '4 mnt baca',
    highlightMetric: 'Kebutuhan dewasa: 7–9 jam tidur per malam',
    steps: [
      'Tetapkan jam tidur target (misalnya pukul 22.30) dan pasang pengingat persiapan tidur 30 menit sebelumnya.',
      'Redupkan cahaya layar ponsel atau laptop 45 menit sebelum memejamkan mata.',
      'Hindari konsumsi kafein setelah pukul 15.00 agar kualitas tidur nyenyak tidak terganggu.',
      'Jaga suhu kamar tetap sejuk dan nyaman untuk mempercepat transisi menuju tidur dalam.',
    ],
  },
  {
    id: 'tip_sleep_2',
    category: 'Pola Tidur',
    title: 'Ritual Relaksasi 15 Menit Sebelum Tidur',
    summary:
      'Pikiran yang masih memikirkan tugas kuliah atau pekerjaan membuat tubuh sulit terlelap. Ritual ringan membantu sistem saraf menjadi lebih tenang.',
    readTime: '3 mnt baca',
    highlightMetric: 'Pernapasan lambat menurunkan ketegangan otot',
    steps: [
      'Lakukan peregangan leher dan bahu ringan selama 5 menit.',
      'Tuliskan daftar tugas esok hari di catatan singkat agar tidak terus dipikirkan di tempat tidur.',
      'Coba teknik pernapasan 4-4-6: tarik napas 4 detik, tahan 4 detik, hembuskan perlahan 6 detik.',
    ],
  },
  {
    id: 'tip_activity_1',
    category: 'Aktivitas Fisik',
    title: 'Target 30 Menit Gerak Harian Tanpa Perlu Gym',
    summary:
      'Aktivitas fisik tidak harus berat atau mahal. Jalan cepat, naik tangga, atau bersepeda santai sudah memberi dampak besar bagi kebugaran.',
    readTime: '3 mnt baca',
    highlightMetric: 'Minimal 150 menit aktivitas sedang per minggu',
    steps: [
      'Pecah menjadi dua sesi 15 menit jika jadwal kuliah atau kerja sedang sangat padat.',
      'Pilih berjalan kaki untuk jarak dekat atau parkir sedikit lebih jauh dari pintu masuk.',
      'Lakukan peregangan aktif selama 3–5 menit setiap 60 menit duduk di depan layar.',
    ],
  },
  {
    id: 'tip_activity_2',
    category: 'Aktivitas Fisik',
    title: 'Pemanasan & Pendinginan Agar Terhindar dari Cedera',
    summary:
      'Memulai olahraga langsung dengan intensitas tinggi berisiko membuat otot kaku. Pemanasan singkat menyiapkan sendi dan sirkulasi darah.',
    readTime: '3 mnt baca',
    highlightMetric: '5 menit pemanasan + 5 menit pendinginan',
    steps: [
      'Mulai dengan gerakan dinamis seperti memutar bahu, jalan di tempat, dan ayunan kaki ringan.',
      'Tingkatkan intensitas secara bertahap sesuai kemampuan tubuh hari itu.',
      'Akhiri sesi olahraga dengan berjalan santai hingga detak jantung turun perlahan, lalu minum air putih.',
    ],
  },
  {
    id: 'tip_lifestyle_1',
    category: 'Pola Hidup Sehat',
    title: 'Aturan 20-20-20 untuk Mahasiswa & Pekerja Layar',
    summary:
      'Menatap layar laptop terlalu lama memicu mata lelah dan sakit kepala ringan. Berikan jeda teratur untuk mata dan postur tubuh Anda.',
    readTime: '2 mnt baca',
    highlightMetric: 'Setiap 20 menit · Lihat jarak 6 meter · 20 detik',
    steps: [
      'Setiap 20 menit menatap layar, alihkan pandangan ke objek berjarak sekitar 6 meter selama 20 detik.',
      'Pastikan posisi layar sejajar dengan garis mata agar leher tidak terus menunduk.',
      'Catat kondisi tubuh Anda di Health Journal setiap sore untuk mengenali pola kelelahan lebih dini.',
    ],
  },
  {
    id: 'tip_lifestyle_2',
    category: 'Pola Hidup Sehat',
    title: 'Keseimbangan Gizi Harian dengan Porsi Sederhana',
    summary:
      'Energi harian yang stabil berawal dari kombinasi karbohidrat kompleks, protein, serat sayur, dan buah dalam piring makan sehari-hari.',
    readTime: '4 mnt baca',
    highlightMetric: 'Isi setengah piring dengan sayur & buah segar',
    steps: [
      'Usahakan selalu menyertakan satu porsi sayur dan satu sumber protein di setiap jam makan utama.',
      'Pilih camilan alami seperti pisang, kacang panggang, atau yoghurt dibanding gorengan berlebih.',
      'Makan secara perlahan tanpa terburu-buru agar sinyal kenyang tubuh bekerja dengan baik.',
    ],
  },
];
