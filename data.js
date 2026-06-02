const APP_CONFIG = {
  name: "Arabiyyah Adventure",
  version: "30.0",
  teacherPasswordHash: "v21-e9bb8a5c73e18ccf",
  schoolDefault: "Madrasah Aliyah",
  roundsPerLevel: 15,
  timerBoost: 45,
  extraLives: 3
};

const SCENES = [
  { id: "gurun", name: "Gurun Sahara", badge: "🏜️" },
  { id: "oasis", name: "Oase Hijaz", badge: "🌴" },
  { id: "pasar", name: "Pasar Arab", badge: "🧺" },
  { id: "madinah", name: "Kota Madinah", badge: "🕌" },
  { id: "kairo", name: "Kairo Tua", badge: "🏛️" },
  { id: "damaskus", name: "Damaskus", badge: "🏰" },
  { id: "baghdad", name: "Baghdad", badge: "📚" },
  { id: "andalusia", name: "Andalusia", badge: "🌙" },
  { id: "mekkah", name: "Makkah", badge: "🕋" },
  { id: "sanaa", name: "Sana'a", badge: "⛰️" }
];

const GLOBAL_WORD_POOL = [
  { ar: "سلام", id: "salam" }, { ar: "اسم", id: "nama" }, { ar: "طالب", id: "siswa laki-laki" }, { ar: "طالبة", id: "siswa perempuan" },
  { ar: "مدرسة", id: "sekolah" }, { ar: "بيت", id: "rumah" }, { ar: "أسرة", id: "keluarga" }, { ar: "كتاب", id: "buku" },
  { ar: "طعام", id: "makanan" }, { ar: "ماء", id: "air" }, { ar: "صحة", id: "kesehatan" }, { ar: "سفر", id: "perjalanan" },
  { ar: "رياضة", id: "olahraga" }, { ar: "جامعة", id: "universitas" }, { ar: "هواية", id: "hobi" }, { ar: "تسوق", id: "berbelanja" }
];

function makeLevel(id, classLevel, phase, unit, titleId, titleAr, qawaid, scene, words, grammar, timer = 90, lives = 5) {
  return {
    id,
    classLevel,
    phase,
    unit,
    titleId,
    titleAr,
    qawaid,
    scene,
    timer,
    lives,
    words,
    grammar
  };
}

const LEVELS = [
  makeLevel(1, "10", "Fase E", 1, "Salam dan Perkenalan", "التحيات والتعارف", "Pembagian kata dan angka 1 sampai 100", "gurun", [
    { ar: "سلام", id: "salam" }, { ar: "مرحبا", id: "halo" }, { ar: "اسم", id: "nama" }, { ar: "أنا", id: "saya" }, { ar: "أنت", id: "kamu laki-laki" },
    { ar: "أنتِ", id: "kamu perempuan" }, { ar: "طالب", id: "siswa laki-laki" }, { ar: "طالبة", id: "siswa perempuan" }, { ar: "واحد", id: "satu" }, { ar: "عشرة", id: "sepuluh" }
  ], [
    { q: "Kata اسم termasuk jenis kata apa?", options: ["اسم", "فعل", "حرف", "عدد"], answer: "اسم", note: "اسم menunjukkan benda, orang, tempat, atau konsep." },
    { q: "Kata يكتب termasuk jenis kata apa?", options: ["اسم", "فعل", "حرف", "ضمير"], answer: "فعل", note: "فعل menunjukkan pekerjaan atau peristiwa." },
    { q: "Arti angka عشرة adalah ...", options: ["satu", "lima", "sepuluh", "seratus"], answer: "sepuluh", note: "عشرة berarti sepuluh." }
  ], 85),
  makeLevel(2, "10", "Fase E", 2, "Keluarga dan Rumah", "الأسرة والبيت", "Dhamir atau kata ganti", "oasis", [
    { ar: "أب", id: "ayah" }, { ar: "أم", id: "ibu" }, { ar: "أخ", id: "saudara laki-laki" }, { ar: "أخت", id: "saudara perempuan" }, { ar: "جد", id: "kakek" },
    { ar: "جدة", id: "nenek" }, { ar: "بيت", id: "rumah" }, { ar: "غرفة", id: "kamar" }, { ar: "هو", id: "dia laki-laki" }, { ar: "هي", id: "dia perempuan" }
  ], [
    { q: "Dhamir untuk dia laki-laki adalah ...", options: ["هو", "هي", "أنا", "نحن"], answer: "هو", note: "هو dipakai untuk dia laki-laki." },
    { q: "Dhamir untuk dia perempuan adalah ...", options: ["هو", "هي", "أنت", "هم"], answer: "هي", note: "هي dipakai untuk dia perempuan." },
    { q: "نحن artinya ...", options: ["saya", "kami/kita", "kamu", "mereka"], answer: "kami/kita", note: "نحن bermakna kami atau kita." }
  ], 90),
  makeLevel(3, "10", "Fase E", 3, "Sekolah dan Lingkungan", "المدرسة والبيئة", "Mufrad, mutsanna, dan jamak", "madinah", [
    { ar: "مدرسة", id: "sekolah" }, { ar: "فصل", id: "kelas" }, { ar: "كتاب", id: "buku" }, { ar: "قلم", id: "pena" }, { ar: "سبورة", id: "papan tulis" },
    { ar: "مكتب", id: "meja" }, { ar: "كرسي", id: "kursi" }, { ar: "معلم", id: "guru laki-laki" }, { ar: "معلمة", id: "guru perempuan" }, { ar: "حديقة", id: "taman" }
  ], [
    { q: "Bentuk مثنى dari كتاب adalah ...", options: ["كتابان", "كتب", "كتاب", "كاتبان"], answer: "كتابان", note: "Mutsanna umumnya ditandai alif nun atau ya nun." },
    { q: "Kata كتب termasuk bentuk ...", options: ["مفرد", "مثنى", "جمع", "حرف"], answer: "جمع", note: "كتب adalah bentuk jamak dari كتاب." },
    { q: "Kata قلم adalah bentuk ...", options: ["مفرد", "مثنى", "جمع", "فعل"], answer: "مفرد", note: "قلم menunjukkan satu pena." }
  ], 90),
  makeLevel(4, "10", "Fase E", 4, "Kehidupan Sehari-hari", "الحياة اليومية", "Pembagian fi'il, mudzakkar, dan muannats", "kairo", [
    { ar: "يذهب", id: "pergi" }, { ar: "يقرأ", id: "membaca" }, { ar: "يكتب", id: "menulis" }, { ar: "يأكل", id: "makan" }, { ar: "يشرب", id: "minum" },
    { ar: "ينام", id: "tidur" }, { ar: "يصلي", id: "salat" }, { ar: "يلعب", id: "bermain" }, { ar: "صباح", id: "pagi" }, { ar: "ليل", id: "malam" }
  ], [
    { q: "يذهب termasuk ...", options: ["فعل", "اسم", "حرف", "عدد"], answer: "فعل", note: "يذهب adalah kata kerja." },
    { q: "طالب termasuk ...", options: ["مذكر", "مؤنث", "مثنى", "حرف"], answer: "مذكر", note: "طالب menunjuk laki-laki." },
    { q: "طالبة termasuk ...", options: ["مذكر", "مؤنث", "جمع", "حرف"], answer: "مؤنث", note: "طالبة menunjuk perempuan." }
  ], 85),
  makeLevel(5, "10", "Fase E", 5, "Hobi", "الهواية", "Adawatul istifham", "damaskus", [
    { ar: "هواية", id: "hobi" }, { ar: "قراءة", id: "membaca" }, { ar: "كتابة", id: "menulis" }, { ar: "رسم", id: "menggambar" }, { ar: "سباحة", id: "berenang" },
    { ar: "كرة", id: "bola" }, { ar: "موسيقى", id: "musik" }, { ar: "ماذا", id: "apa" }, { ar: "أين", id: "di mana" }, { ar: "متى", id: "kapan" }
  ], [
    { q: "أين digunakan untuk menanyakan ...", options: ["tempat", "waktu", "orang", "jumlah"], answer: "tempat", note: "أين berarti di mana." },
    { q: "متى digunakan untuk menanyakan ...", options: ["waktu", "tempat", "benda", "warna"], answer: "waktu", note: "متى berarti kapan." },
    { q: "ماذا berarti ...", options: ["apa", "siapa", "berapa", "mengapa"], answer: "apa", note: "ماذا berarti apa." }
  ], 80),
  makeLevel(6, "10", "Fase E", 6, "Makanan dan Minuman", "الطعام والشراب", "Zharaf makān dan zharaf zamān", "baghdad", [
    { ar: "طعام", id: "makanan" }, { ar: "شراب", id: "minuman" }, { ar: "ماء", id: "air" }, { ar: "خبز", id: "roti" }, { ar: "أرز", id: "nasi" },
    { ar: "لحم", id: "daging" }, { ar: "فاكهة", id: "buah" }, { ar: "في", id: "di" }, { ar: "تحت", id: "di bawah" }, { ar: "قبل", id: "sebelum" }
  ], [
    { q: "فوق termasuk zharaf ...", options: ["مكان", "زمان", "عدد", "ضمير"], answer: "مكان", note: "فوق menunjukkan tempat." },
    { q: "قبل termasuk zharaf ...", options: ["زمان", "مكان", "اسم", "فعل"], answer: "زمان", note: "قبل menunjukkan waktu." },
    { q: "تحت berarti ...", options: ["di atas", "di bawah", "sebelum", "sesudah"], answer: "di bawah", note: "تحت bermakna di bawah." }
  ], 85),
  makeLevel(7, "11", "Fase F", 1, "Berbelanja", "التسوق", "Bilangan ribuan, jutaan, miliar, dan triliun", "pasar", [
    { ar: "تسوق", id: "berbelanja" }, { ar: "سوق", id: "pasar" }, { ar: "ثمن", id: "harga" }, { ar: "مال", id: "uang" }, { ar: "رخيص", id: "murah" },
    { ar: "غالي", id: "mahal" }, { ar: "ألف", id: "seribu" }, { ar: "مليون", id: "sejuta" }, { ar: "مليار", id: "miliar" }, { ar: "بائع", id: "penjual" }
  ], [
    { q: "ألف berarti ...", options: ["seratus", "seribu", "sejuta", "semiliar"], answer: "seribu", note: "ألف berarti seribu." },
    { q: "مليون berarti ...", options: ["seribu", "sejuta", "miliar", "triliun"], answer: "sejuta", note: "مليون berarti sejuta." },
    { q: "Kata غالي artinya ...", options: ["murah", "mahal", "baru", "lama"], answer: "mahal", note: "غالي berarti mahal." }
  ], 80),
  makeLevel(8, "11", "Fase F", 2, "Kesehatan", "الصحة", "Huruf jar dan huruf athaf", "oasis", [
    { ar: "صحة", id: "kesehatan" }, { ar: "طبيب", id: "dokter" }, { ar: "مريض", id: "sakit" }, { ar: "دواء", id: "obat" }, { ar: "مستشفى", id: "rumah sakit" },
    { ar: "جسم", id: "tubuh" }, { ar: "رأس", id: "kepala" }, { ar: "عين", id: "mata" }, { ar: "من", id: "dari" }, { ar: "إلى", id: "ke" }
  ], [
    { q: "من termasuk ...", options: ["حرف جر", "حرف عطف", "فعل", "ضمير"], answer: "حرف جر", note: "من adalah huruf jar." },
    { q: "و termasuk ...", options: ["حرف عطف", "حرف جر", "اسم", "فعل"], answer: "حرف عطف", note: "و adalah huruf athaf." },
    { q: "إلى berarti ...", options: ["dari", "ke", "di atas", "bersama"], answer: "ke", note: "إلى berarti ke." }
  ], 85),
  makeLevel(9, "11", "Fase F", 3, "Perjalanan", "السفر", "Isim nakirah dan isim ma'rifah", "sanaa", [
    { ar: "سفر", id: "perjalanan" }, { ar: "طائرة", id: "pesawat" }, { ar: "قطار", id: "kereta" }, { ar: "سيارة", id: "mobil" }, { ar: "فندق", id: "hotel" },
    { ar: "مدينة", id: "kota" }, { ar: "قرية", id: "desa" }, { ar: "جواز", id: "paspor" }, { ar: "حقيبة", id: "tas" }, { ar: "تذكرة", id: "tiket" }
  ], [
    { q: "Kata المدرسة termasuk isim ...", options: ["معرفة", "نكرة", "فعل", "حرف"], answer: "معرفة", note: "ال membuat kata menjadi ma'rifah." },
    { q: "Kata مدرسة tanpa ال termasuk isim ...", options: ["نكرة", "معرفة", "مثنى", "جمع"], answer: "نكرة", note: "Nakirah belum menunjukkan sesuatu yang tertentu." },
    { q: "Tanda umum isim ma'rifah pada kata benda adalah ...", options: ["ال", "و", "من", "لم"], answer: "ال", note: "ال sering menjadi tanda ma'rifah." }
  ], 85),
  makeLevel(10, "11", "Fase F", 4, "Haji dan Umrah", "الحج والعمرة", "Pembagian fi'il, mudzakkar, dan muannats", "mekkah", [
    { ar: "حج", id: "haji" }, { ar: "عمرة", id: "umrah" }, { ar: "كعبة", id: "ka'bah" }, { ar: "طواف", id: "tawaf" }, { ar: "سعي", id: "sa'i" },
    { ar: "إحرام", id: "ihram" }, { ar: "مسجد", id: "masjid" }, { ar: "يدعو", id: "berdoa" }, { ar: "يزور", id: "mengunjungi" }, { ar: "يرجع", id: "kembali" }
  ], [
    { q: "يدعو termasuk ...", options: ["فعل", "اسم", "حرف", "عدد"], answer: "فعل", note: "يدعو adalah kata kerja." },
    { q: "مسجد termasuk ...", options: ["مذكر", "مؤنث", "فعل", "ضمير"], answer: "مذكر", note: "مسجد digunakan sebagai bentuk mudzakkar." },
    { q: "كعبة termasuk ...", options: ["مؤنث", "مذكر", "مثنى", "حرف"], answer: "مؤنث", note: "Kata berakhiran ta marbuthah umumnya muannats." }
  ], 80),
  makeLevel(11, "11", "Fase F", 5, "Teknologi Informasi", "تكنولوجيا الإعلام والاتصال", "Tashrif fi'il madhi lughawi", "baghdad", [
    { ar: "حاسوب", id: "komputer" }, { ar: "هاتف", id: "telepon" }, { ar: "إنترنت", id: "internet" }, { ar: "رسالة", id: "pesan" }, { ar: "برنامج", id: "program" },
    { ar: "شاشة", id: "layar" }, { ar: "فتح", id: "membuka" }, { ar: "كتب", id: "telah menulis" }, { ar: "قرأ", id: "telah membaca" }, { ar: "دخل", id: "telah masuk" }
  ], [
    { q: "كتب termasuk fi'il ...", options: ["ماض", "مضارع", "أمر", "حرف"], answer: "ماض", note: "كتب menunjukkan pekerjaan lampau." },
    { q: "قرأ berarti ...", options: ["telah membaca", "sedang menulis", "akan pergi", "masuklah"], answer: "telah membaca", note: "قرأ adalah fi'il madhi." },
    { q: "Bentuk كتب cocok untuk dhamir ...", options: ["هو", "هي", "أنا", "نحن"], answer: "هو", note: "كتب dapat bermakna dia laki-laki telah menulis." }
  ], 80),
  makeLevel(12, "11", "Fase F", 6, "Agama-agama di Indonesia", "الأديان في إندونيسيا", "Tashrif fi'il mudhari' lughawi", "andalusia", [
    { ar: "دين", id: "agama" }, { ar: "إسلام", id: "Islam" }, { ar: "مسيحية", id: "Kristen" }, { ar: "هندوسية", id: "Hindu" }, { ar: "بوذية", id: "Buddha" },
    { ar: "مسجد", id: "masjid" }, { ar: "كنيسة", id: "gereja" }, { ar: "يقرأ", id: "sedang membaca" }, { ar: "يكتب", id: "sedang menulis" }, { ar: "يذهب", id: "sedang pergi" }
  ], [
    { q: "يقرأ termasuk fi'il ...", options: ["مضارع", "ماض", "أمر", "اسم"], answer: "مضارع", note: "يقرأ menunjukkan pekerjaan sedang atau akan dilakukan." },
    { q: "يكتب berarti ...", options: ["sedang menulis", "telah menulis", "tulislah", "buku"], answer: "sedang menulis", note: "يكتب adalah fi'il mudhari'." },
    { q: "Huruf awal ي pada يذهب menunjukkan dhamir ...", options: ["هو", "أنا", "نحن", "أنتِ"], answer: "هو", note: "يذهب dapat bermakna dia laki-laki sedang pergi." }
  ], 80),
  makeLevel(13, "12", "Fase F", 1, "Olahraga", "الرياضة", "Na'at dan idhafah", "gurun", [
    { ar: "رياضة", id: "olahraga" }, { ar: "كرة", id: "bola" }, { ar: "سباحة", id: "renang" }, { ar: "جري", id: "lari" }, { ar: "ملعب", id: "lapangan" },
    { ar: "لاعب", id: "pemain" }, { ar: "سريع", id: "cepat" }, { ar: "قوي", id: "kuat" }, { ar: "فريق", id: "tim" }, { ar: "مباراة", id: "pertandingan" }
  ], [
    { q: "Dalam الطالب المجتهد, kata المجتهد berfungsi sebagai ...", options: ["نعت", "مضاف", "فعل", "حرف"], answer: "نعت", note: "Na'at menjelaskan sifat kata sebelumnya." },
    { q: "كتاب الطالب merupakan susunan ...", options: ["إضافة", "نعت", "فعل", "ضمير"], answer: "إضافة", note: "Idhafah adalah hubungan kepemilikan atau penyandaran." },
    { q: "Na'at biasanya mengikuti man'ut dalam ...", options: ["jenis dan jumlah", "angka saja", "waktu saja", "huruf saja"], answer: "jenis dan jumlah", note: "Na'at mengikuti man'ut dalam beberapa aspek gramatikal." }
  ], 80),
  makeLevel(14, "12", "Fase F", 2, "Pemuda", "الشباب", "Fi'il mabni ma'lum dan mabni majhul", "madinah", [
    { ar: "شباب", id: "pemuda" }, { ar: "فتى", id: "pemuda laki-laki" }, { ar: "فتاة", id: "pemudi" }, { ar: "نشاط", id: "aktivitas" }, { ar: "مستقبل", id: "masa depan" },
    { ar: "قوة", id: "kekuatan" }, { ar: "عمل", id: "pekerjaan" }, { ar: "كتب", id: "telah menulis" }, { ar: "كُتب", id: "telah ditulis" }, { ar: "فتح", id: "telah membuka" }
  ], [
    { q: "كتب الطالب الرسالة adalah contoh fi'il ...", options: ["مبني للمعلوم", "مبني للمجهول", "اسم", "حرف"], answer: "مبني للمعلوم", note: "Pelaku pekerjaannya disebutkan." },
    { q: "كُتبت الرسالة adalah contoh fi'il ...", options: ["مبني للمجهول", "مبني للمعلوم", "أمر", "حرف"], answer: "مبني للمجهول", note: "Fokus pada pekerjaan, pelaku tidak disebutkan." },
    { q: "Mabni majhul dalam bahasa Indonesia sering sepadan dengan bentuk ...", options: ["pasif", "aktif", "perintah", "pertanyaan"], answer: "pasif", note: "Mabni majhul mendekati pola kalimat pasif." }
  ], 75),
  makeLevel(15, "12", "Fase F", 3, "Syair Arab", "الشعر العربي", "Isim tafdhil", "andalusia", [
    { ar: "شعر", id: "syair" }, { ar: "شاعر", id: "penyair" }, { ar: "بيت", id: "bait" }, { ar: "لغة", id: "bahasa" }, { ar: "جميل", id: "indah" },
    { ar: "أجمل", id: "lebih indah" }, { ar: "كبير", id: "besar" }, { ar: "أكبر", id: "lebih besar" }, { ar: "صغير", id: "kecil" }, { ar: "أصغر", id: "lebih kecil" }
  ], [
    { q: "أكبر termasuk ...", options: ["اسم تفضيل", "اسم نكرة", "فعل ماض", "حرف جر"], answer: "اسم تفضيل", note: "Isim tafdhil menunjukkan makna lebih atau paling." },
    { q: "أجمل berarti ...", options: ["lebih indah", "indah", "kecil", "paling kuat"], answer: "lebih indah", note: "أجمل bermakna lebih indah." },
    { q: "Pola umum isim tafdhil adalah ...", options: ["أفعل", "فاعل", "مفعول", "يفعل"], answer: "أفعل", note: "Banyak isim tafdhil mengikuti pola أفعل." }
  ], 75),
  makeLevel(16, "12", "Fase F", 4, "Peradaban Islam", "الحضارة الإسلامية", "Asmaul khamsah dan af'alul khamsah", "baghdad", [
    { ar: "حضارة", id: "peradaban" }, { ar: "علم", id: "ilmu" }, { ar: "عالم", id: "ilmuwan" }, { ar: "تاريخ", id: "sejarah" }, { ar: "ثقافة", id: "budaya" },
    { ar: "أبو", id: "ayah dari" }, { ar: "أخو", id: "saudara dari" }, { ar: "فو", id: "mulut" }, { ar: "ذو", id: "pemilik" }, { ar: "حم", id: "mertua" }
  ], [
    { q: "أبو termasuk bagian dari ...", options: ["الأسماء الخمسة", "الأفعال الخمسة", "اسم التفضيل", "حرف العطف"], answer: "الأسماء الخمسة", note: "أبو adalah salah satu asmaul khamsah." },
    { q: "يفعلان termasuk ...", options: ["الأفعال الخمسة", "الأسماء الخمسة", "نعت", "إضافة"], answer: "الأفعال الخمسة", note: "Af'alul khamsah mencakup bentuk dengan alif tatsniyah, waw jamak, dan ya mukhatabah." },
    { q: "يرفع asmaul khamsah umumnya dengan tanda ...", options: ["واو", "ألف", "ياء", "كسرة"], answer: "واو", note: "Pada kondisi tertentu, asmaul khamsah rafa' dengan waw." }
  ], 75),
  makeLevel(17, "12", "Fase F", 5, "Belajar di Universitas", "الدراسة في الجامعة", "Fi'il mudhari' marfu', manshub, dan majzum", "kairo", [
    { ar: "جامعة", id: "universitas" }, { ar: "محاضرة", id: "kuliah" }, { ar: "طالب", id: "mahasiswa" }, { ar: "أستاذ", id: "dosen" }, { ar: "بحث", id: "penelitian" },
    { ar: "يدرس", id: "belajar" }, { ar: "لن", id: "tidak akan" }, { ar: "لم", id: "tidak telah" }, { ar: "كي", id: "agar" }, { ar: "لا", id: "tidak" }
  ], [
    { q: "لن يدرس adalah contoh mudhari' ...", options: ["منصوب", "مرفوع", "مجزوم", "ماض"], answer: "منصوب", note: "لن menashabkan fi'il mudhari'." },
    { q: "لم يدرس adalah contoh mudhari' ...", options: ["مجزوم", "منصوب", "مرفوع", "أمر"], answer: "مجزوم", note: "لم menjazmkan fi'il mudhari'." },
    { q: "يدرس tanpa amil nashab/jazm umumnya ...", options: ["مرفوع", "منصوب", "مجزوم", "مبني للمجهول"], answer: "مرفوع", note: "Fi'il mudhari' dasar umumnya marfu'." }
  ], 70),
  makeLevel(18, "Bonus", "Penguatan", 1, "Bonus Mufradat Cepat", "تدريب المفردات", "Penguatan kosakata campuran Fase E", "gurun", [
    { ar: "قلم", id: "pena" }, { ar: "دفتر", id: "buku tulis" }, { ar: "حقيبة", id: "tas" }, { ar: "باب", id: "pintu" }, { ar: "نافذة", id: "jendela" },
    { ar: "طاولة", id: "meja" }, { ar: "كرسي", id: "kursi" }, { ar: "ساعة", id: "jam" }, { ar: "يوم", id: "hari" }, { ar: "شهر", id: "bulan" }
  ], [
    { q: "دفتر artinya ...", options: ["buku tulis", "pena", "tas", "jendela"], answer: "buku tulis", note: "دفتر berarti buku tulis." },
    { q: "نافذة artinya ...", options: ["pintu", "jendela", "meja", "kursi"], answer: "jendela", note: "نافذة berarti jendela." },
    { q: "ساعة artinya ...", options: ["jam", "hari", "bulan", "tahun"], answer: "jam", note: "ساعة berarti jam." }
  ], 70),
  makeLevel(19, "Bonus", "Penguatan", 2, "Bonus Angka Arab", "الأرقام", "Penguatan bilangan", "pasar", [
    { ar: "واحد", id: "satu" }, { ar: "اثنان", id: "dua" }, { ar: "ثلاثة", id: "tiga" }, { ar: "أربعة", id: "empat" }, { ar: "خمسة", id: "lima" },
    { ar: "ستة", id: "enam" }, { ar: "سبعة", id: "tujuh" }, { ar: "ثمانية", id: "delapan" }, { ar: "تسعة", id: "sembilan" }, { ar: "عشرة", id: "sepuluh" }
  ], [
    { q: "خمسة berarti ...", options: ["lima", "empat", "tiga", "enam"], answer: "lima", note: "خمسة berarti lima." },
    { q: "ثمانية berarti ...", options: ["delapan", "tujuh", "sembilan", "sepuluh"], answer: "delapan", note: "ثمانية berarti delapan." },
    { q: "ثلاثة berarti ...", options: ["dua", "tiga", "empat", "lima"], answer: "tiga", note: "ثلاثة berarti tiga." }
  ], 65),
  makeLevel(20, "Bonus", "Penguatan", 3, "Bonus Percakapan", "المحادثة", "Ungkapan percakapan pendek", "madinah", [
    { ar: "كيف حالك", id: "apa kabarmu" }, { ar: "بخير", id: "baik" }, { ar: "شكرا", id: "terima kasih" }, { ar: "عفوا", id: "sama-sama" }, { ar: "نعم", id: "ya" },
    { ar: "لا", id: "tidak" }, { ar: "من فضلك", id: "tolong" }, { ar: "آسف", id: "maaf" }, { ar: "إلى اللقاء", id: "sampai jumpa" }, { ar: "صباح الخير", id: "selamat pagi" }
  ], [
    { q: "شكرا biasanya dijawab dengan ...", options: ["عفوا", "لا", "أين", "متى"], answer: "عفوا", note: "عفوا dapat bermakna sama-sama." },
    { q: "كيف حالك berarti ...", options: ["apa kabarmu", "siapa namamu", "di mana rumahmu", "berapa umurmu"], answer: "apa kabarmu", note: "كيف حالك adalah sapaan menanyakan kabar." },
    { q: "صباح الخير berarti ...", options: ["selamat pagi", "selamat malam", "sampai jumpa", "terima kasih"], answer: "selamat pagi", note: "صباح الخير berarti selamat pagi." }
  ], 70),
  makeLevel(21, "Bonus", "Penguatan", 4, "Bonus Kata Kerja", "الأفعال", "Penguatan fi'il madhi dan mudhari'", "damaskus", [
    { ar: "كتب", id: "telah menulis" }, { ar: "يكتب", id: "sedang menulis" }, { ar: "قرأ", id: "telah membaca" }, { ar: "يقرأ", id: "sedang membaca" }, { ar: "ذهب", id: "telah pergi" },
    { ar: "يذهب", id: "sedang pergi" }, { ar: "جلس", id: "telah duduk" }, { ar: "يجلس", id: "sedang duduk" }, { ar: "فتح", id: "telah membuka" }, { ar: "يفتح", id: "sedang membuka" }
  ], [
    { q: "ذهب termasuk fi'il ...", options: ["ماض", "مضارع", "أمر", "حرف"], answer: "ماض", note: "ذهب menunjukkan pekerjaan lampau." },
    { q: "يفتح termasuk fi'il ...", options: ["مضارع", "ماض", "أمر", "اسم"], answer: "مضارع", note: "يفتح menunjukkan pekerjaan sedang atau akan dilakukan." },
    { q: "Perbedaan madhi dan mudhari' terutama terletak pada ...", options: ["waktu pekerjaan", "jumlah huruf saja", "warna tulisan", "letak kalimat"], answer: "waktu pekerjaan", note: "Madhi lampau, mudhari' sedang atau akan." }
  ], 70),
  makeLevel(22, "Bonus", "Penguatan", 5, "Bonus Huruf Jar", "حروف الجر", "Penguatan preposisi Arab", "oasis", [
    { ar: "من", id: "dari" }, { ar: "إلى", id: "ke" }, { ar: "في", id: "di dalam" }, { ar: "على", id: "di atas" }, { ar: "عن", id: "tentang" },
    { ar: "ب", id: "dengan" }, { ar: "ك", id: "seperti" }, { ar: "ل", id: "untuk" }, { ar: "تحت", id: "di bawah" }, { ar: "فوق", id: "di atas" }
  ], [
    { q: "على berarti ...", options: ["di atas", "di bawah", "dari", "ke"], answer: "di atas", note: "على bermakna di atas." },
    { q: "في berarti ...", options: ["di dalam", "dari", "tentang", "seperti"], answer: "di dalam", note: "في bermakna di dalam." },
    { q: "ل berarti ...", options: ["untuk", "dengan", "dari", "ke"], answer: "untuk", note: "ل bermakna untuk." }
  ], 65),
  makeLevel(23, "Bonus", "Penguatan", 6, "Bonus Dhamir", "الضمائر", "Penguatan kata ganti", "kairo", [
    { ar: "أنا", id: "saya" }, { ar: "نحن", id: "kami/kita" }, { ar: "أنت", id: "kamu laki-laki" }, { ar: "أنتِ", id: "kamu perempuan" }, { ar: "هو", id: "dia laki-laki" },
    { ar: "هي", id: "dia perempuan" }, { ar: "هما", id: "mereka berdua" }, { ar: "هم", id: "mereka laki-laki" }, { ar: "هن", id: "mereka perempuan" }, { ar: "أنتم", id: "kalian laki-laki" }
  ], [
    { q: "أنا berarti ...", options: ["saya", "kami", "dia", "mereka"], answer: "saya", note: "أنا berarti saya." },
    { q: "أنتم digunakan untuk ...", options: ["kalian laki-laki", "saya", "dia perempuan", "mereka berdua"], answer: "kalian laki-laki", note: "أنتم adalah dhamir mukhatab jamak mudzakkar." },
    { q: "هما berarti ...", options: ["mereka berdua", "mereka banyak", "kita", "saya"], answer: "mereka berdua", note: "هما menunjukkan dua orang atau dua benda." }
  ], 65),
  makeLevel(24, "Bonus", "Penguatan", 7, "Bonus Idhafah", "الإضافة", "Penguatan susunan idhafah", "andalusia", [
    { ar: "كتاب الطالب", id: "buku siswa" }, { ar: "باب الفصل", id: "pintu kelas" }, { ar: "بيت الأستاذ", id: "rumah guru" }, { ar: "قلم علي", id: "pena Ali" }, { ar: "مدرسة المدينة", id: "sekolah kota" },
    { ar: "حقيبة فاطمة", id: "tas Fatimah" }, { ar: "غرفة النوم", id: "kamar tidur" }, { ar: "ملعب المدرسة", id: "lapangan sekolah" }, { ar: "مكتبة الجامعة", id: "perpustakaan universitas" }, { ar: "سوق المدينة", id: "pasar kota" }
  ], [
    { q: "كتاب الطالب adalah contoh ...", options: ["إضافة", "نعت", "فعل", "حرف"], answer: "إضافة", note: "Idhafah menyandarkan satu isim kepada isim lain." },
    { q: "Dalam باب الفصل, kata باب disebut ...", options: ["مضاف", "مضاف إليه", "فعل", "حرف"], answer: "مضاف", note: "Kata pertama dalam idhafah disebut mudhaf." },
    { q: "Dalam باب الفصل, kata الفصل disebut ...", options: ["مضاف إليه", "مضاف", "نعت", "فعل"], answer: "مضاف إليه", note: "Kata kedua dalam idhafah disebut mudhaf ilaih." }
  ], 70),
  makeLevel(25, "Bonus", "Penguatan", 8, "Bonus Na'at", "النعت", "Penguatan kata sifat", "madinah", [
    { ar: "طالب مجتهد", id: "siswa rajin" }, { ar: "طالبة مجتهدة", id: "siswi rajin" }, { ar: "بيت كبير", id: "rumah besar" }, { ar: "مدرسة جميلة", id: "sekolah indah" }, { ar: "كتاب جديد", id: "buku baru" },
    { ar: "قلم أحمر", id: "pena merah" }, { ar: "فصل نظيف", id: "kelas bersih" }, { ar: "مدينة كبيرة", id: "kota besar" }, { ar: "ولد صغير", id: "anak laki-laki kecil" }, { ar: "بنت صغيرة", id: "anak perempuan kecil" }
  ], [
    { q: "Dalam طالب مجتهد, مجتهد disebut ...", options: ["نعت", "منعوت", "مضاف", "فعل"], answer: "نعت", note: "Na'at menjelaskan sifat man'ut." },
    { q: "Dalam طالبة مجتهدة, bentuk sifat mengikuti ...", options: ["muannats", "mudzakkar", "jamak", "angka"], answer: "muannats", note: "Na'at mengikuti jenis kata yang disifati." },
    { q: "Kata جميل pada بيت جميل berarti ...", options: ["indah", "besar", "kecil", "baru"], answer: "indah", note: "جميل berarti indah." }
  ], 70),
  makeLevel(26, "Bonus", "Penguatan", 9, "Bonus Teks Pendek", "النص القصير", "Pemahaman kalimat sederhana", "baghdad", [
    { ar: "أذهب إلى المدرسة", id: "saya pergi ke sekolah" }, { ar: "أقرأ الكتاب", id: "saya membaca buku" }, { ar: "أكتب الدرس", id: "saya menulis pelajaran" }, { ar: "أشرب الماء", id: "saya minum air" }, { ar: "آكل الخبز", id: "saya makan roti" },
    { ar: "ألعب الكرة", id: "saya bermain bola" }, { ar: "أحب العربية", id: "saya suka bahasa Arab" }, { ar: "أجلس في الفصل", id: "saya duduk di kelas" }, { ar: "أسكن في المدينة", id: "saya tinggal di kota" }, { ar: "أزور المكتبة", id: "saya mengunjungi perpustakaan" }
  ], [
    { q: "أذهب إلى المدرسة berarti ...", options: ["saya pergi ke sekolah", "saya membaca buku", "saya makan roti", "saya tidur"], answer: "saya pergi ke sekolah", note: "أذهب إلى المدرسة bermakna saya pergi ke sekolah." },
    { q: "أشرب الماء berarti ...", options: ["saya minum air", "saya makan roti", "saya menulis pelajaran", "saya bermain"], answer: "saya minum air", note: "أشرب الماء bermakna saya minum air." },
    { q: "أحب العربية berarti ...", options: ["saya suka bahasa Arab", "saya pergi ke sekolah", "saya duduk", "saya mengunjungi"], answer: "saya suka bahasa Arab", note: "أحب العربية bermakna saya suka bahasa Arab." }
  ], 70),
  makeLevel(27, "Bonus", "Penguatan", 10, "Final Boss Bahasa Arab", "الرئيس الأخير", "Evaluasi campuran semua kelas", "mekkah", [
    { ar: "اللغة العربية", id: "bahasa Arab" }, { ar: "المفردات", id: "kosakata" }, { ar: "القواعد", id: "tata bahasa" }, { ar: "الجملة", id: "kalimat" }, { ar: "القراءة", id: "membaca" },
    { ar: "الكتابة", id: "menulis" }, { ar: "الاستماع", id: "menyimak" }, { ar: "الكلام", id: "berbicara" }, { ar: "الطالب المجتهد", id: "siswa rajin" }, { ar: "كتاب الطالب", id: "buku siswa" }
  ], [
    { q: "كتاب الطالب termasuk ...", options: ["إضافة", "نعت", "فعل", "حرف"], answer: "إضافة", note: "Ini adalah susunan idhafah." },
    { q: "الطالب المجتهد mengandung struktur ...", options: ["نعت", "إضافة", "مبني للمجهول", "عدد"], answer: "نعت", note: "المجتهد menjadi sifat dari الطالب." },
    { q: "يكتب termasuk fi'il ...", options: ["مضارع", "ماض", "أمر", "اسم"], answer: "مضارع", note: "يكتب adalah fi'il mudhari'." },
    { q: "كتب termasuk fi'il ...", options: ["ماض", "مضارع", "أمر", "حرف"], answer: "ماض", note: "كتب adalah fi'il madhi." },
    { q: "لن يكتب adalah mudhari' ...", options: ["منصوب", "مرفوع", "مجزوم", "مبني للمجهول"], answer: "منصوب", note: "لن menashabkan fi'il mudhari'." }
  ], 75)
];

const CLASS_GRAMMAR_BANK = {
  "10": [
    { q: "Dalam pembagian kata Arab, kata yang menunjukkan benda atau orang disebut ...", options: ["اسم", "فعل", "حرف", "جملة"], answer: "اسم", note: "Isim menunjukkan benda, orang, tempat, atau konsep." },
    { q: "Kata kerja dalam bahasa Arab disebut ...", options: ["اسم", "فعل", "حرف", "عدد"], answer: "فعل", note: "Fi'il adalah kata kerja atau kata yang menunjukkan perbuatan." },
    { q: "Kata ganti أنا berarti ...", options: ["saya", "kamu", "dia", "kami"], answer: "saya", note: "أنا adalah dhamir untuk orang pertama tunggal." },
    { q: "Bentuk مثنى biasanya menunjukkan jumlah ...", options: ["satu", "dua", "tiga", "banyak"], answer: "dua", note: "Mutsanna digunakan untuk menunjukkan dua benda atau dua orang." },
    { q: "أين termasuk adawatul istifham untuk menanyakan ...", options: ["tempat", "waktu", "jumlah", "sebab"], answer: "tempat", note: "أين digunakan untuk menanyakan tempat." },
    { q: "متى digunakan untuk menanyakan ...", options: ["waktu", "tempat", "orang", "benda"], answer: "waktu", note: "متى digunakan untuk pertanyaan tentang waktu." }
  ],
  "11": [
    { q: "حرف جر berfungsi membuat isim setelahnya menjadi ...", options: ["مجرور", "مرفوع", "منصوب", "مجزوم"], answer: "مجرور", note: "Isim setelah huruf jar berkedudukan majrur." },
    { q: "و dalam حروف العطف bermakna ...", options: ["dan", "atau", "kemudian", "tetapi"], answer: "dan", note: "و adalah huruf athaf yang berarti dan." },
    { q: "الاسم النكرة adalah isim yang bermakna ...", options: ["umum atau belum tertentu", "sudah tertentu", "kata kerja", "kata sambung"], answer: "umum atau belum tertentu", note: "Isim nakirah menunjukkan makna umum atau belum tertentu." },
    { q: "الكتاب termasuk isim ma'rifah karena memiliki tanda ...", options: ["ال", "تاء", "ياء", "نون"], answer: "ال", note: "Alif lam membuat isim menjadi ma'rifah." },
    { q: "Fi'il madhi menunjukkan perbuatan pada waktu ...", options: ["lampau", "sekarang", "akan datang", "perintah"], answer: "lampau", note: "Fi'il madhi menunjukkan kejadian yang telah terjadi." },
    { q: "Fi'il mudhari' biasanya menunjukkan makna ...", options: ["sedang atau akan", "telah", "larangan", "nama benda"], answer: "sedang atau akan", note: "Fi'il mudhari' dapat menunjukkan masa sekarang atau akan datang." }
  ],
  "12": [
    { q: "Na'at harus mengikuti man'ut dalam i'rab, jenis, jumlah, dan ...", options: ["ma'rifah atau nakirah", "warna", "suara", "panjang kata"], answer: "ma'rifah atau nakirah", note: "Na'at mengikuti man'ut dalam beberapa aspek gramatikal." },
    { q: "Susunan idhafah terdiri atas mudhaf dan ...", options: ["mudhaf ilaih", "fa'il", "maf'ul", "khabar"], answer: "mudhaf ilaih", note: "Idhafah tersusun dari mudhaf dan mudhaf ilaih." },
    { q: "Fi'il mabni lil majhul adalah kata kerja yang pelakunya ...", options: ["tidak disebutkan", "selalu disebutkan", "berjumlah dua", "berupa benda"], answer: "tidak disebutkan", note: "Dalam bentuk majhul, pelaku tidak dinyatakan secara langsung." },
    { q: "Isim tafdhil biasanya menunjukkan makna ...", options: ["lebih atau paling", "larangan", "jumlah dua", "tempat"], answer: "lebih atau paling", note: "Isim tafdhil digunakan untuk perbandingan." },
    { q: "أبوك termasuk salah satu contoh ...", options: ["الأسماء الخمسة", "الأفعال الخمسة", "اسم التفضيل", "حرف الجر"], answer: "الأسماء الخمسة", note: "أب termasuk asmaul khamsah dalam kondisi tertentu." },
    { q: "لن يذهب termasuk mudhari' ...", options: ["منصوب", "مرفوع", "مجزوم", "مبني"], answer: "منصوب", note: "لن membuat fi'il mudhari' menjadi manshub." }
  ],
  "Bonus": [
    { q: "Kalimat tanya dalam bahasa Arab disebut ...", options: ["استفهام", "نعت", "إضافة", "ضمير"], answer: "استفهام", note: "Istifham digunakan untuk pertanyaan." },
    { q: "Kata قبل menunjukkan keterangan ...", options: ["waktu", "warna", "jumlah", "orang"], answer: "waktu", note: "قبل termasuk keterangan waktu dalam konteks tertentu." },
    { q: "Kata فوق menunjukkan keterangan ...", options: ["tempat", "waktu", "jumlah", "pekerjaan"], answer: "tempat", note: "فوق menunjukkan posisi di atas." },
    { q: "Dhamir هم digunakan untuk ...", options: ["mereka laki-laki", "mereka perempuan", "saya", "kami"], answer: "mereka laki-laki", note: "هم adalah dhamir untuk mereka laki-laki." }
  ]
};

