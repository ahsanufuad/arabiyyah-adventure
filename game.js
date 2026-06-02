const app = document.getElementById("app");
const STUDENT_KEY = "kalimahArabStudentsV5";
const SCORE_KEY = "kalimahArabScoresV5";
const SCHOOL_KEY = "kalimahArabSchoolV5";
const MUSIC_KEY = "kalimahArabMusicV7";
const MUSIC_VOLUME_KEY = "kalimahArabMusicVolumeV7";
const SFX_VOLUME_KEY = "kalimahArabSfxVolumeV8";
const PRACTICE_KEY = "kalimahArabPracticeV16";
const CUSTOM_QUESTION_KEY = "kalimahArabCustomQuestionsV16";
const TEACHER_PASSWORD_HASH_KEY = "arabiyyahAdventureTeacherPasswordHashV21";
const TEACHER_SESSION_KEY = "arabiyyahAdventureTeacherSessionV22";
const TEACHER_RECOVERY_HASH_KEY = "arabiyyahAdventureTeacherRecoveryHashV22";
const TEACHER_RECOVERY_CREATED_KEY = "arabiyyahAdventureTeacherRecoveryCreatedV22";
const STUDENT_SECURITY_VERSION = "v23";
const STUDENT_MIN_PASSWORD_LENGTH = 4;

let authMode = "register";
let currentUser = null;
let currentLevel = null;
let currentQuestions = [];
let currentQuestionIndex = 0;
let selectedLetters = [];
let timeLeft = 0;
let timerId = null;
let gameState = null;
let bgmEnabled = localStorage.getItem(MUSIC_KEY) === "on";
let bgmVolume = Number(localStorage.getItem(MUSIC_VOLUME_KEY) || "0.26");
let audioCtx = null;
let masterGain = null;
let musicLoopId = null;
let sfxGain = null;
let sfxVolume = Number(localStorage.getItem(SFX_VOLUME_KEY) || "0.55");
let currentPractice = null;
let currentFlashcards = null;
let currentRunMode = "battle";
let currentRemedialFocus = "-";

const PALETTE = {
  x: "transparent",
  o: "#1b2733",
  s: "#f3c08d",
  h: "#3b2a23",
  b: "#1e8f66",
  w: "#fff6df",
  g: "#d8a531",
  r: "#c94045",
  p: "#8d55c7",
  n: "#17283d",
  y: "#f3bd3f",
  m: "#6d342f",
  e: "#6dd4d2"
};

const AVATAR_OPTIONS = [
  { name: "Ahmad", label: "Ahmad · Laki-laki", src: "assets/avatars/ahmad.png" },
  { name: "Zaid", label: "Zaid · Laki-laki", src: "assets/avatars/zaid.png" },
  { name: "Faris", label: "Faris · Laki-laki", src: "assets/avatars/faris.png" },
  { name: "Aisyah", label: "Aisyah · Perempuan", src: "assets/avatars/aisyah.png" },
  { name: "Maryam", label: "Maryam · Perempuan", src: "assets/avatars/maryam.png" }
];


const STORY_ARCS = {
  "10": {
    title: "Kota Mufradat",
    subtitle: "Gerbang dasar bahasa Arab",
    opening: "Kitab Kalimah mulai kehilangan huruf-huruf pentingnya. Pelajar harus melewati Kota Mufradat untuk menguatkan salam, keluarga, sekolah, kegiatan harian, hobi, makanan, dan minuman.",
    missionPrefix: "Pulihkan potongan kalimah dengan memahami mufradat dan qawaid dasar."
  },
  "11": {
    title: "Rute Safar dan Pasar Ilmu",
    subtitle: "Petualangan komunikasi situasional",
    opening: "Monster qawaid menyebarkan kekacauan di pasar, rumah sakit, jalur perjalanan, tempat ibadah, dan dunia teknologi. Pelajar harus memakai bahasa Arab secara tepat sesuai konteks.",
    missionPrefix: "Kuasai mufradat tematik dan struktur bahasa tingkat menengah."
  },
  "12": {
    title: "Menara Peradaban dan Universitas",
    subtitle: "Tantangan qawaid lanjutan",
    opening: "Di puncak Menara Ilmu, naskah syair, peradaban, dan bahasa akademik dijaga oleh monster yang lebih kuat. Pelajar harus membaca, menganalisis, dan memilih struktur yang benar.",
    missionPrefix: "Tunjukkan penguasaan qawaid lanjutan melalui battle bertahap."
  },
  "Bonus": {
    title: "Gerbang Penguatan",
    subtitle: "Latihan tambahan lintas materi",
    opening: "Setelah menyelesaikan misi utama, pelajar dapat membuka gerbang penguatan untuk mengulang dan memperkuat materi yang paling penting.",
    missionPrefix: "Perkuat kembali mufradat dan qawaid agar siap menghadapi evaluasi."
  }
};

function getCurrentStudentAvatar() {
  const index = Number(currentUser?.avatarIndex || 0);
  return AVATAR_OPTIONS[index % AVATAR_OPTIONS.length] || AVATAR_OPTIONS[0];
}

function avatarImgHtml(id, avatarIndex, size = "") {
  const avatar = AVATAR_OPTIONS[Number(avatarIndex) % AVATAR_OPTIONS.length] || AVATAR_OPTIONS[0];
  return `<img id="${id}" class="avatar-portrait ${size}" src="${avatar.src}" alt="${avatar.name}">`;
}

function renderAvatarChooser(selected = "0") {
  const active = Number(selected || 0);
  return `
    <div class="avatar-grid">
      ${AVATAR_OPTIONS.map((avatar, index) => `
        <button type="button" class="avatar-card ${index === active ? "active" : ""}" onclick="selectStudentAvatar(${index})">
          <img src="${avatar.src}" alt="${avatar.name}">
          <span class="avatar-name">${avatar.label}</span>
        </button>
      `).join("")}
    </div>
  `;
}

const MONSTER_SPRITES = [
  [
    "xxxxppppxxxx",
    "xxxppppppxxx",
    "xxppopopppxx",
    "xpppppppppx",
    "xppprrrpppx",
    "xxppppppxx",
    "xpppppppppx",
    "pppppppppppp",
    "pxppppppppxp",
    "xxxppppxxxx",
    "xxppxxppxxx",
    "xppxxxxppxx"
  ],
  [
    "xxxxrrrrxxxx",
    "xxxrrrrrrxxx",
    "xxrroorrxx",
    "xrrrrrrrrxx",
    "xrryyyyrrxx",
    "xxrrrrrrxxx",
    "xxxrrrrxxxx",
    "xxrrrrrrxxx",
    "xrrxrrxrrxx",
    "rrxxrrxxrrx",
    "xxxrrrrxxxx",
    "xxrrxxrrxxx"
  ],
  [
    "xxxxeeeeeeee",
    "xxxeeeeeeee",
    "xxeeooeeeeex",
    "xeeeeeeyeeex",
    "xeeeyyyyeeex",
    "xxeeeeeeexx",
    "xeeeeeeeeex",
    "eeeeeeeeeeee",
    "exxeeeeeexxe",
    "xxxeeeeexxx",
    "xxeexxeexxx",
    "xeexxxxeexx"
  ],
  [
    "xxxxmmmmxxxx",
    "xxxmmmmmmxxx",
    "xxmmoommxxx",
    "xmmmmmmmmxx",
    "xmmyyyymmxx",
    "xxmmmmmmxxx",
    "xmmmmmmmmxx",
    "mmmmmmmmmmmm",
    "mxxmmmmxxmmx",
    "xxxmmmmxxxx",
    "xxmmxxmmxxx",
    "xmmxxxxmmxx"
  ]
];

function parseStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.warn(`Data ${key} tidak valid dan direset:`, error);
    localStorage.setItem(key, "[]");
    return [];
  }
}

function generateStudentSalt() {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `stu-${Date.now().toString(36)}-${randomPart}`;
}

function hashStudentPassword(value, salt = "") {
  const text = `arabiyyah-adventure-v23::${String(value || "")}::${String(salt || "")}::student-account`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i += 1) {
    h1 ^= text.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
    h2 = Math.imul(h2 ^ text.charCodeAt(i), 0x85ebca6b);
  }
  return `stu-v23-${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
}

function createStudentPasswordFields(password) {
  const passwordSalt = generateStudentSalt();
  return {
    passwordHash: hashStudentPassword(password, passwordSalt),
    passwordSalt,
    passwordVersion: STUDENT_SECURITY_VERSION,
    passwordUpdatedAt: new Date().toISOString()
  };
}

function sanitizeStudentRecord(student) {
  if (!student || typeof student !== "object") return null;
  const clean = { ...student };
  if (clean.password && !clean.passwordHash) {
    const fields = createStudentPasswordFields(clean.password);
    clean.passwordHash = fields.passwordHash;
    clean.passwordSalt = fields.passwordSalt;
    clean.passwordVersion = fields.passwordVersion;
    clean.passwordUpdatedAt = fields.passwordUpdatedAt;
    clean.passwordMigratedAt = new Date().toISOString();
  }
  delete clean.password;
  return clean;
}

function stripSensitiveStudentFields(student) {
  if (!student || typeof student !== "object") return student;
  const { password, passwordHash, passwordSalt, ...safeStudent } = student;
  return safeStudent;
}

function getStudents() {
  const raw = parseStoredArray(STUDENT_KEY);
  const cleaned = raw.map(sanitizeStudentRecord).filter(Boolean);
  const changed = JSON.stringify(raw) !== JSON.stringify(cleaned);
  if (changed) localStorage.setItem(STUDENT_KEY, JSON.stringify(cleaned));
  return cleaned;
}

function saveStudents(students) {
  const cleaned = (Array.isArray(students) ? students : []).map(sanitizeStudentRecord).filter(Boolean);
  localStorage.setItem(STUDENT_KEY, JSON.stringify(cleaned));
}

function verifyStudentPassword(student, password) {
  if (!student) return false;
  if (student.passwordHash && student.passwordSalt) {
    return hashStudentPassword(password, student.passwordSalt) === student.passwordHash;
  }
  return false;
}

function studentSecurityStatusHtmlV23() {
  const students = getStudents();
  const protectedCount = students.filter(s => s.passwordHash && s.passwordSalt && !s.password).length;
  return `
    <div class="notice-card success">
      <b>Keamanan Data Siswa V30</b>
      <p>${protectedCount}/${students.length} akun siswa tersimpan tanpa password mentah. Akun lama dimigrasikan otomatis ketika data dibuka.</p>
    </div>
  `;
}

function getScores() {
  return parseStoredArray(SCORE_KEY);
}

function saveScores(scores) {
  localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
}

function getSchoolName() {
  return localStorage.getItem(SCHOOL_KEY) || APP_CONFIG.schoolDefault;
}

function setSchoolName(value) {
  localStorage.setItem(SCHOOL_KEY, value || APP_CONFIG.schoolDefault);
}

function effectiveTimer(level) {
  return Number(level.timer || 90) + Number(APP_CONFIG.timerBoost || 0);
}

function effectiveLives(level) {
  return Number(level.lives || 5) + Number(APP_CONFIG.extraLives || 0);
}

function toast(message) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 2600);
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeArabic(text) {
  return String(text || "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ـ/g, "")
    .replace(/\s+/g, "")
    .trim();
}

function escapeHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function jsArg(value) {
  return JSON.stringify(String(value || ""))
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function uniqueNonEmpty(values) {
  return [...new Set((values || []).map(value => String(value || "").trim()).filter(Boolean))];
}

function validateCustomQuestionItem(item) {
  const errors = [];
  const type = item.type === "build" ? "build" : "choice";
  const prompt = String(item.prompt || "").trim();
  const answer = String(item.answer || "").trim();
  if (!prompt) errors.push("Pertanyaan wajib diisi.");
  if (!answer) errors.push("Jawaban benar wajib diisi.");
  if (type === "choice") {
    const wrongOptions = uniqueNonEmpty([item.optionA, item.optionB, item.optionC]).filter(option => option !== answer);
    if (wrongOptions.length < 2) errors.push("Pilihan ganda minimal memiliki dua opsi salah yang berbeda dari jawaban benar.");
  }
  if (type === "build") {
    const tokens = String(item.tokens || "").split("|").map(part => part.trim()).filter(Boolean);
    if (String(item.tokens || "").trim() && tokens.length < 2) errors.push("Jenis susun membutuhkan minimal dua potongan jika kolom potongan diisi.");
  }
  return errors;
}


function getCustomQuestionBank() {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_QUESTION_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

function saveCustomQuestionBank(items) {
  localStorage.setItem(CUSTOM_QUESTION_KEY, JSON.stringify(items || []));
}

function getCustomQuestionsForLevel(levelId) {
  return getCustomQuestionBank().filter(item => String(item.levelId) === String(levelId));
}

function makeCustomQuestionId() {
  return `CQ${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function normalizeCustomQuestion(item) {
  const title = item.category || item.title || "Soal Buatan Guru";
  if (item.type === "build") {
    const tokenText = String(item.tokens || "").trim();
    const answer = String(item.answer || "").trim();
    const tokens = tokenText
      ? tokenText.split("|").map(part => part.trim()).filter(Boolean)
      : (title.includes("Kalimat") ? answer.split(/\s+/).filter(Boolean) : [...answer.replace(/\s+/g, "")]);
    return {
      type: "build",
      title,
      prompt: item.prompt || "Susun jawaban yang benar.",
      letters: shuffle(tokens),
      answer: tokens.join(""),
      note: item.note || `Jawaban yang benar adalah ${answer}.`,
      speak: item.speak || "",
      source: "teacher",
      customId: item.id,
      concept: `custom-${item.id}`,
      avoidRepeat: false
    };
  }
  const answer = String(item.answer || "").trim();
  const wrongOptions = uniqueNonEmpty([item.optionA, item.optionB, item.optionC]).filter(option => option !== answer);
  return {
    type: "choice",
    title,
    prompt: item.prompt || "Pilih jawaban yang benar.",
    arabic: item.arabic || "",
    options: shuffle([answer, ...wrongOptions]),
    answer,
    note: item.note || "Soal ini dibuat oleh guru.",
    speak: item.speak || "",
    source: "teacher",
    customId: item.id,
    concept: `custom-${item.id}`,
    avoidRepeat: false
  };
}

function getTeacherCustomQuestions(level) {
  return getCustomQuestionsForLevel(level.id)
    .map(normalizeCustomQuestion)
    .filter(question => question.answer && (question.type === "build" || (question.options || []).length >= 2));
}

function getCustomQuestionStats() {
  const items = getCustomQuestionBank();
  const byLevel = {};
  items.forEach(item => {
    const key = String(item.levelId);
    byLevel[key] = (byLevel[key] || 0) + 1;
  });
  return { total: items.length, byLevel };
}


function getScene(sceneId) {
  return SCENES.find(scene => scene.id === sceneId) || SCENES[0];
}

function renderSprite(target, matrix, size = "") {
  const node = document.createElement("div");
  node.className = `sprite ${size}`;
  matrix.forEach(row => {
    [...row].forEach(key => {
      const cell = document.createElement("span");
      cell.className = "pixel-cell";
      cell.style.background = PALETTE[key] || "transparent";
      node.appendChild(cell);
    });
  });
  target.innerHTML = "";
  target.appendChild(node);
}

function spriteHtml(id, matrix, size = "") {
  setTimeout(() => {
    const target = document.getElementById(id);
    if (target) renderSprite(target, matrix, size);
  }, 0);
  return `<div id="${id}"></div>`;
}


function musicControlsHtml() {
  const volumeValue = Math.round(Math.max(0, Math.min(1, bgmVolume)) * 100);
  const sfxValue = Math.round(Math.max(0, Math.min(1, sfxVolume)) * 100);
  return `
    <div class="music-control no-print">
      <button class="small-btn music-btn" onclick="toggleBgm()">${bgmEnabled ? "🔊 Backsound" : "🔇 Backsound"}</button>
      <input class="music-slider" type="range" min="0" max="100" value="${volumeValue}" title="Volume backsound" oninput="setBgmVolume(this.value)">
      <span class="sound-label">SFX</span>
      <input class="music-slider sfx-slider" type="range" min="0" max="100" value="${sfxValue}" title="Volume efek suara" oninput="setSfxVolume(this.value)">
    </div>
  `;
}

function ensureAudioContext() {
  if (!window.AudioContext && !window.webkitAudioContext) {
    toast("Browser ini belum mendukung Web Audio.");
    return false;
  }
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = bgmVolume;
    masterGain.connect(audioCtx.destination);
    sfxGain = audioCtx.createGain();
    sfxGain.gain.value = sfxVolume;
    sfxGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return true;
}

function scheduleTone(freq, start, duration, gainLevel = 0.055, type = "triangle") {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainLevel, start + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + duration + 0.06);
}

function schedulePixelPercussion(start) {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(95, start);
  osc.frequency.exponentialRampToValueAtTime(55, start + 0.11);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.04, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + 0.16);
}

function playBgmPhrase() {
  if (!bgmEnabled || !audioCtx) return;
  const now = audioCtx.currentTime + 0.05;
  const melody = [293.66, 329.63, 349.23, 440.00, 392.00, 349.23, 329.63, 293.66, 261.63, 293.66, 329.63, 392.00, 349.23, 329.63, 293.66, 261.63];
  const bass = [146.83, 146.83, 130.81, 146.83, 174.61, 164.81, 146.83, 130.81];
  melody.forEach((freq, index) => {
    scheduleTone(freq, now + index * 0.38, 0.28, 0.046, index % 4 === 0 ? "sine" : "triangle");
  });
  bass.forEach((freq, index) => {
    scheduleTone(freq, now + index * 0.76, 0.58, 0.032, "sine");
  });
  [0, 2, 4, 6].forEach(step => schedulePixelPercussion(now + step * 0.76));
}

function startBgm() {
  bgmEnabled = true;
  localStorage.setItem(MUSIC_KEY, "on");
  if (!ensureAudioContext()) return;
  if (masterGain) masterGain.gain.setTargetAtTime(bgmVolume, audioCtx.currentTime, 0.04);
  if (musicLoopId) clearInterval(musicLoopId);
  playBgmPhrase();
  musicLoopId = setInterval(playBgmPhrase, 6100);
  updateMusicButtons();
}

function stopBgm() {
  bgmEnabled = false;
  localStorage.setItem(MUSIC_KEY, "off");
  if (musicLoopId) clearInterval(musicLoopId);
  musicLoopId = null;
  if (audioCtx && masterGain) masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
  updateMusicButtons();
}

function toggleBgm() {
  if (bgmEnabled) stopBgm();
  else startBgm();
}

function setBgmVolume(value) {
  const raw = Number(value);
  bgmVolume = Math.max(0, Math.min(1, Number.isFinite(raw) ? raw / 100 : 0.26));
  localStorage.setItem(MUSIC_VOLUME_KEY, String(bgmVolume));
  if (masterGain && audioCtx && bgmEnabled) {
    masterGain.gain.setTargetAtTime(bgmVolume, audioCtx.currentTime, 0.04);
  }
  document.querySelectorAll(".music-slider").forEach(slider => {
    if (Number(slider.value) !== Math.round(bgmVolume * 100)) slider.value = Math.round(bgmVolume * 100);
  });
}

function setSfxVolume(value) {
  const raw = Number(value);
  sfxVolume = Math.max(0, Math.min(1, Number.isFinite(raw) ? raw / 100 : 0.55));
  localStorage.setItem(SFX_VOLUME_KEY, String(sfxVolume));
  if (sfxGain && audioCtx) {
    sfxGain.gain.setTargetAtTime(sfxVolume, audioCtx.currentTime, 0.035);
  }
  document.querySelectorAll(".sfx-slider").forEach(slider => {
    if (Number(slider.value) !== Math.round(sfxVolume * 100)) slider.value = Math.round(sfxVolume * 100);
  });
}

function scheduleSfxTone(freq, start, duration, gainLevel = 0.16, type = "square") {
  if (!audioCtx || !sfxGain) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainLevel, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(sfxGain);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function scheduleSfxNoise(start, duration = 0.16, gainLevel = 0.11) {
  if (!audioCtx || !sfxGain) return;
  const bufferSize = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  const source = audioCtx.createBufferSource();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(700, start);
  gain.gain.setValueAtTime(gainLevel, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(sfxGain);
  source.start(start);
}

function playSfx(type) {
  if (!ensureAudioContext()) return;
  if (sfxGain) sfxGain.gain.setTargetAtTime(sfxVolume, audioCtx.currentTime, 0.02);
  const now = audioCtx.currentTime + 0.01;
  if (type === "click") {
    scheduleSfxTone(660, now, 0.055, 0.07, "square");
    scheduleSfxTone(990, now + 0.045, 0.045, 0.045, "triangle");
  } else if (type === "attack") {
    scheduleSfxTone(392, now, 0.09, 0.13, "square");
    scheduleSfxTone(784, now + 0.07, 0.11, 0.16, "sawtooth");
    scheduleSfxTone(1174, now + 0.15, 0.08, 0.10, "triangle");
  } else if (type === "hurt") {
    scheduleSfxTone(220, now, 0.12, 0.16, "sawtooth");
    scheduleSfxTone(146.83, now + 0.08, 0.16, 0.12, "square");
    scheduleSfxNoise(now, 0.16, 0.08);
  } else if (type === "collapse") {
    scheduleSfxTone(330, now, 0.10, 0.14, "square");
    scheduleSfxTone(247, now + 0.10, 0.13, 0.13, "square");
    scheduleSfxTone(196, now + 0.23, 0.16, 0.12, "sawtooth");
    scheduleSfxTone(98, now + 0.40, 0.30, 0.16, "sawtooth");
    scheduleSfxNoise(now + 0.28, 0.38, 0.13);
  } else if (type === "win") {
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => scheduleSfxTone(freq, now + idx * 0.11, 0.16, 0.11, "triangle"));
  }
}

function triggerAnimation(selector, className, duration = 650) {
  const node = document.querySelector(selector);
  if (!node) return;
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
  window.setTimeout(() => node.classList.remove(className), duration);
}

function spawnBattleEffect(text, variant = "good") {
  const area = document.querySelector(".battle-area");
  if (!area) return;
  const effect = document.createElement("div");
  effect.className = `battle-effect ${variant}`;
  effect.textContent = text;
  area.appendChild(effect);
  window.setTimeout(() => effect.remove(), 900);
}

function updateMusicButtons() {
  document.querySelectorAll(".music-btn").forEach(button => {
    button.textContent = bgmEnabled ? "🔊 Backsound" : "🔇 Backsound";
  });
}

function activateSavedBgmAfterGesture() {
  if (bgmEnabled && !musicLoopId) startBgm();
}

document.addEventListener("click", activateSavedBgmAfterGesture, { once: true, capture: true });

document.addEventListener("pointerdown", event => {
  const target = event.target.closest("button, input[type=range], select, .avatar-card");
  if (target) playSfx("click");
}, { capture: true });

function renderAuth() {
  clearInterval(timerId);
  const isRegister = authMode === "register";
  app.innerHTML = `
    <div class="app-shell">
      <section class="hero">
        <div class="panel">
          <span class="brand-kicker">🎮 ${APP_CONFIG.name} V${APP_CONFIG.version}</span>
          <h1>Game Bahasa Arab Pixel untuk Kelas 10 sampai 12</h1>
          <p class="lead">Siswa bertualang menyusun huruf Arab, menjawab arti mufradat, dan menaklukkan monster qawaid. Data skor tersimpan lokal dan bisa dipantau melalui panel guru.</p>
          <div class="badge-row">
            <span class="badge">🧑‍🎓 Login siswa</span>
            <span class="badge">🏜️ Wilayah Arab pixel</span>
            <span class="badge">⏱️ Timer level</span>
            <span class="badge">📊 Rekap guru</span>
            <span class="badge">🏅 Sertifikat</span>
          </div>
          ${musicControlsHtml()}
        </div>
        <div class="panel dark pixel-showcase">
          <div class="pixel-sun"></div>
          <div class="pixel-building one"></div>
          <div class="pixel-building two"></div>
          <div class="pixel-building three"></div>
          <div class="sprite-stage avatar-stage">
            ${avatarImgHtml("auth-avatar-preview", "0", "hero")}
            ${spriteHtml("auth-monster-sprite", MONSTER_SPRITES[0], "big")}
          </div>
          <div class="pixel-ground"></div>
        </div>
      </section>
      <section class="panel auth-card" style="margin-top: 20px;">
        <div class="tab-row">
          <button class="tab-btn ${isRegister ? "active" : ""}" onclick="setAuthMode('register')">Daftar Siswa</button>
          <button class="tab-btn ${!isRegister ? "active" : ""}" onclick="setAuthMode('login')">Login Siswa</button>
          <button class="tab-btn" onclick="renderTeacherLogin()">Panel Guru</button>
        </div>
        <h2>${isRegister ? "Daftar Akun Pelajar" : "Login Pelajar"}</h2>
        <div class="form-grid">
          <div class="field">
            <label>Nama pelajar</label>
            <input id="studentName" type="text" placeholder="Contoh: Ahmad Zaki">
          </div>
          <div class="field">
            <label>Kelas</label>
            <select id="studentClass">
              <option value="10">Kelas 10</option>
              <option value="11">Kelas 11</option>
              <option value="12">Kelas 12</option>
            </select>
          </div>
          <div class="field">
            <label>Absen</label>
            <input id="studentAbsent" type="number" min="1" placeholder="Contoh: 12">
          </div>
          <div class="field">
            <label>Password</label>
            <input id="studentPassword" type="password" placeholder="Masukkan password">
            <small class="muted">V30 mempertahankan keamanan data siswa dan menambahkan mode hafalan serta review kesalahan.</small>
          </div>
          ${isRegister ? `
          <div class="field">
            <label>Nama sekolah</label>
            <input id="studentSchool" type="text" placeholder="Contoh: MA Negeri 1" value="${escapeHtml(getSchoolName())}">
          </div>
          <div class="field">
            <label>Jurusan</label>
            <select id="studentMajor">
              <option value="Umum">Umum</option>
              <option value="IPA">IPA</option>
              <option value="IPS">IPS</option>
              <option value="Bahasa">Bahasa</option>
              <option value="Agama">Agama</option>
            </select>
          </div>
          <div class="field full">
            <label>Pilih karakter pelajar</label>
            <input id="studentAvatar" type="hidden" value="0">
            ${renderAvatarChooser("0")}
          </div>` : ""}
        </div>
        <div class="auth-actions">
          <button class="primary-btn" onclick="${isRegister ? "registerStudent()" : "loginStudent()"}">${isRegister ? "Daftar dan Masuk" : "Masuk Game"}</button>
          <button class="secondary-btn" onclick="quickDemo()">Demo Cepat</button>
        </div>
      </section>
    </div>
  `;
}

function setAuthMode(mode) {
  authMode = mode;
  renderAuth();
}

function selectStudentAvatar(index) {
  const safeIndex = Number(index) || 0;
  const input = document.getElementById("studentAvatar");
  if (input) input.value = String(safeIndex);
  document.querySelectorAll(".avatar-card").forEach((card, cardIndex) => {
    card.classList.toggle("active", cardIndex === safeIndex);
  });
  const preview = document.getElementById("auth-avatar-preview");
  if (preview) preview.src = (AVATAR_OPTIONS[safeIndex] || AVATAR_OPTIONS[0]).src;
}

function registerStudent() {
  const name = document.getElementById("studentName").value.trim();
  const classLevel = document.getElementById("studentClass").value;
  const absent = document.getElementById("studentAbsent").value.trim();
  const password = document.getElementById("studentPassword").value.trim();
  const school = document.getElementById("studentSchool").value.trim() || APP_CONFIG.schoolDefault;
  const major = document.getElementById("studentMajor").value;
  const avatarIndex = document.getElementById("studentAvatar")?.value || "0";
  if (!name || !classLevel || !absent || !password) {
    toast("Lengkapi nama, kelas, absen, dan password.");
    return;
  }
  if (password.length < STUDENT_MIN_PASSWORD_LENGTH) {
    toast(`Password siswa minimal ${STUDENT_MIN_PASSWORD_LENGTH} karakter.`);
    return;
  }
  const students = getStudents();
  const exists = students.some(s => s.name.toLowerCase() === name.toLowerCase() && s.classLevel === classLevel && String(s.absent) === String(absent));
  if (exists) {
    toast("Akun dengan nama, kelas, dan absen tersebut sudah ada.");
    return;
  }
  const student = {
    id: `S${Date.now()}`,
    name,
    classLevel,
    absent,
    ...createStudentPasswordFields(password),
    school,
    major,
    avatarIndex,
    createdAt: new Date().toISOString()
  };
  students.push(student);
  saveStudents(students);
  autoUploadStudentV16(student);
  currentUser = stripSensitiveStudentFields(student);
  toast("Akun berhasil dibuat. Password siswa sudah diamankan.");
  renderDashboard();
}

function loginStudent() {
  const name = document.getElementById("studentName").value.trim();
  const classLevel = document.getElementById("studentClass").value;
  const absent = document.getElementById("studentAbsent").value.trim();
  const password = document.getElementById("studentPassword").value.trim();
  const students = getStudents();
  const student = students.find(s => s.name.toLowerCase() === name.toLowerCase() && s.classLevel === classLevel && String(s.absent) === String(absent) && verifyStudentPassword(s, password));
  if (!student) {
    toast("Data login belum cocok. Cek nama, kelas, absen, dan password.");
    return;
  }
  currentUser = stripSensitiveStudentFields(student);
  saveStudents(students);
  renderDashboard();
}

function quickDemo() {
  currentUser = {
    id: `DEMO${Date.now()}`,
    name: "Siswa Demo",
    classLevel: "10",
    absent: "1",
    school: getSchoolName(),
    major: "Umum",
    avatarIndex: String(Math.floor(Math.random() * AVATAR_OPTIONS.length))
  };
  renderDashboard();
}

function hashTeacherPassword(value) {
  const text = `arabiyyah-adventure-v21::${String(value || "")}::teacher-panel`;
  let h1 = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h1 ^= text.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193) >>> 0;
  }
  let h2 = 0x9747b28c;
  for (let i = text.length - 1; i >= 0; i -= 1) {
    h2 ^= text.charCodeAt(i);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `v21-${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
}

function getTeacherPasswordHash() {
  return localStorage.getItem(TEACHER_PASSWORD_HASH_KEY) || APP_CONFIG.teacherPasswordHash;
}

function verifyTeacherPassword(password) {
  return hashTeacherPassword(password) === getTeacherPasswordHash();
}

function isTeacherUsingInitialPassword() {
  return getTeacherPasswordHash() === APP_CONFIG.teacherPasswordHash;
}

function normalizeTeacherRecoveryCode(value) {
  return String(value || "").trim().toUpperCase().replace(/\s+/g, "");
}

function hashTeacherRecoveryCode(value) {
  return hashTeacherPassword(`recovery-code::${normalizeTeacherRecoveryCode(value)}`);
}

function getTeacherRecoveryHash() {
  return localStorage.getItem(TEACHER_RECOVERY_HASH_KEY) || "";
}

function hasTeacherRecoveryCode() {
  return Boolean(getTeacherRecoveryHash());
}

function getRandomRecoveryChar(alphabet) {
  if (window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return alphabet[arr[0] % alphabet.length];
  }
  return alphabet[Math.floor(Math.random() * alphabet.length)];
}

function makeTeacherRecoveryCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const segment = () => Array.from({ length: 4 }, () => getRandomRecoveryChar(alphabet)).join("");
  return `ARABIYYAH-RESET-${segment()}-${segment()}`;
}

function saveNewTeacherRecoveryCode() {
  const code = makeTeacherRecoveryCode();
  localStorage.setItem(TEACHER_RECOVERY_HASH_KEY, hashTeacherRecoveryCode(code));
  localStorage.setItem(TEACHER_RECOVERY_CREATED_KEY, new Date().toISOString());
  return code;
}

function verifyTeacherRecoveryCode(code) {
  const storedHash = getTeacherRecoveryHash();
  if (!storedHash) return false;
  return hashTeacherRecoveryCode(code) === storedHash;
}

function getTeacherRecoveryCreatedLabel() {
  const raw = localStorage.getItem(TEACHER_RECOVERY_CREATED_KEY);
  if (!raw) return "-";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID");
}

function renderTeacherRecoveryStatusCard() {
  if (hasTeacherRecoveryCode()) {
    return `
      <div class="notice-card success recovery-card">
        <b>Kode Pemulihan Guru sudah aktif.</b>
        <p>Kode dibuat pada ${escapeHtml(getTeacherRecoveryCreatedLabel())}. Simpan kode tersebut di tempat aman. Jika kode hilang, guru dapat membuat ulang kode baru selama masih bisa masuk ke Panel Guru.</p>
        <button class="secondary-btn" type="button" onclick="createOrRotateTeacherRecoveryCode()">Buat Ulang Kode Pemulihan</button>
      </div>
    `;
  }
  return `
    <div class="notice-card warning recovery-card">
      <b>Kode Pemulihan Guru belum dibuat.</b>
      <p>Buat kode pemulihan agar password guru dapat direset ketika lupa. Kode hanya ditampilkan saat dibuat, jadi guru wajib menyimpannya.</p>
      <button class="primary-btn" type="button" onclick="createOrRotateTeacherRecoveryCode()">Buat Kode Pemulihan</button>
    </div>
  `;
}

function copyTeacherRecoveryCode(code) {
  const text = String(code || "");
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast("Kode pemulihan berhasil disalin.")).catch(() => toast("Salin kode pemulihan secara manual."));
    return;
  }
  toast("Salin kode pemulihan secara manual.");
}

function renderTeacherRecoveryCodePanel(code, message = "Kode Pemulihan Guru berhasil dibuat.") {
  clearInterval(timerId);
  app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <div class="user-pill">🛡️ Kode Pemulihan Guru V30</div>
        <div class="row-actions">
          <button class="secondary-btn" onclick="renderTeacherPasswordPanel()">Kembali ke Keamanan Guru</button>
          <button class="secondary-btn" onclick="renderTeacherPanel()">Dashboard Guru</button>
        </div>
      </div>
      <section class="panel" style="max-width: 780px; margin: 0 auto;">
        <span class="brand-kicker">🛡️ Simpan Kode Pemulihan</span>
        <h2>Kode Pemulihan Guru</h2>
        <p class="lead">${escapeHtml(message)} Kode ini dipakai untuk mereset password jika guru lupa password. Simpan di tempat yang aman dan jangan dibagikan kepada siswa.</p>
        <div class="recovery-code-box">${escapeHtml(code)}</div>
        <div class="auth-actions" style="margin-top: 14px;">
          <button class="primary-btn" onclick='copyTeacherRecoveryCode(${JSON.stringify(code)})'>Salin Kode</button>
          <button class="secondary-btn" onclick="renderTeacherPasswordPanel()">Saya Sudah Menyimpan</button>
        </div>
        <p class="muted" style="margin-top: 16px;">Demi keamanan, kode lama otomatis tidak berlaku setelah kode baru dibuat.</p>
      </section>
    </div>
  `;
}

function createOrRotateTeacherRecoveryCode() {
  if (!requireTeacherAuth()) return;
  if (hasTeacherRecoveryCode()) {
    const ok = confirm("Membuat ulang kode pemulihan akan membatalkan kode lama. Lanjutkan?");
    if (!ok) return;
  }
  const code = saveNewTeacherRecoveryCode();
  renderTeacherRecoveryCodePanel(code, "Kode Pemulihan Guru baru berhasil dibuat.");
}

function renderTeacherForgotPasswordPanel() {
  clearInterval(timerId);
  app.innerHTML = `
    <div class="app-shell">
      <div class="panel" style="max-width: 660px; margin: 60px auto;">
        <span class="brand-kicker">🔑 Lupa Password Guru</span>
        <h2>Reset Password Guru</h2>
        <p class="lead">Masukkan Kode Pemulihan Guru yang pernah dibuat di menu keamanan. Setelah kode benar, guru dapat membuat password baru.</p>
        ${hasTeacherRecoveryCode() ? `` : `<div class="notice-card warning"><b>Kode pemulihan belum tersedia.</b><p>Reset tidak dapat dilakukan karena kode pemulihan belum pernah dibuat pada browser ini. Masuk dengan password yang masih berlaku, lalu buat kode dari menu Keamanan Guru.</p></div>`}
        <div class="field full">
          <label>Kode Pemulihan Guru</label>
          <input id="teacherRecoveryCode" type="text" placeholder="Contoh: ARABIYYAH-RESET-ABCD-1234">
        </div>
        <div class="field full">
          <label>Password baru</label>
          <input id="resetTeacherPassword" type="password" placeholder="Minimal 6 karakter">
        </div>
        <div class="field full">
          <label>Ulangi password baru</label>
          <input id="resetTeacherPasswordConfirm" type="password" placeholder="Ulangi password baru">
        </div>
        <div class="auth-actions" style="margin-top: 14px;">
          <button class="primary-btn" onclick="resetTeacherPasswordWithRecoveryCode()">Reset Password</button>
          <button class="secondary-btn" onclick="renderTeacherLogin()">Kembali ke Login Guru</button>
        </div>
        <p class="muted" style="margin-top: 16px;">Fitur ini hanya mengubah password guru. Materi, soal bawaan, Bank Soal Guru, dan nilai siswa tidak ikut berubah.</p>
      </div>
    </div>
  `;
}

function resetTeacherPasswordWithRecoveryCode() {
  const code = document.getElementById("teacherRecoveryCode")?.value || "";
  const newPassword = document.getElementById("resetTeacherPassword")?.value.trim() || "";
  const confirmPassword = document.getElementById("resetTeacherPasswordConfirm")?.value.trim() || "";
  if (!hasTeacherRecoveryCode()) {
    toast("Kode pemulihan belum dibuat pada browser ini.");
    return;
  }
  if (!code || !newPassword || !confirmPassword) {
    toast("Lengkapi kode pemulihan, password baru, dan konfirmasi password.");
    return;
  }
  if (!verifyTeacherRecoveryCode(code)) {
    toast("Kode pemulihan tidak valid.");
    return;
  }
  if (newPassword.length < 6) {
    toast("Password baru minimal 6 karakter.");
    return;
  }
  if (newPassword !== confirmPassword) {
    toast("Konfirmasi password baru belum sama.");
    return;
  }
  localStorage.setItem(TEACHER_PASSWORD_HASH_KEY, hashTeacherPassword(newPassword));
  sessionStorage.setItem(TEACHER_SESSION_KEY, "active");
  const newCode = saveNewTeacherRecoveryCode();
  toast("Password guru berhasil direset.");
  renderTeacherRecoveryCodePanel(newCode, "Password guru berhasil direset. Kode pemulihan lama sudah diganti dengan kode baru.");
}

function isTeacherAuthenticated() {
  return sessionStorage.getItem(TEACHER_SESSION_KEY) === "active";
}

function requireTeacherAuth() {
  if (isTeacherAuthenticated()) return true;
  toast("Silakan login sebagai guru terlebih dahulu.");
  renderTeacherLogin();
  return false;
}

function renderTeacherLogin() {
  clearInterval(timerId);
  app.innerHTML = `
    <div class="app-shell">
      <div class="panel" style="max-width: 620px; margin: 60px auto;">
        <span class="brand-kicker">📊 Panel Guru</span>
        <h2>Masuk Panel Guru</h2>
        <p class="lead">Masukkan password guru untuk melihat perkembangan siswa, mencetak laporan, mengekspor CSV, mengelola Bank Soal Guru, dan mencetak sertifikat per siswa.</p>
        <div class="field full">
          <label>Password guru</label>
          <input id="teacherPassword" type="password" placeholder="Masukkan password guru" onkeydown="if(event.key==='Enter') teacherLogin()">
          <p class="muted">V30 mempertahankan keamanan login guru, kode pemulihan, dan proteksi role cloud dari versi sebelumnya.</p>
        </div>
        <div class="auth-actions" style="margin-top: 14px;">
          <button class="primary-btn" onclick="teacherLogin()">Masuk Panel Guru</button>
          <button class="secondary-btn" onclick="renderTeacherForgotPasswordPanel()">Lupa Password?</button>
          <button class="secondary-btn" onclick="renderAuth()">Kembali</button>
        </div>
      </div>
    </div>
  `;
}

function teacherLogin() {
  const pass = document.getElementById("teacherPassword").value.trim();
  if (!pass) {
    toast("Masukkan password guru.");
    return;
  }
  if (!verifyTeacherPassword(pass)) {
    toast("Password guru salah.");
    return;
  }
  sessionStorage.setItem(TEACHER_SESSION_KEY, "active");
  toast("Login guru berhasil.");
  renderTeacherPanel();
}

function teacherLogout() {
  sessionStorage.removeItem(TEACHER_SESSION_KEY);
  toast("Guru berhasil logout.");
  renderTeacherLogin();
}

function renderTeacherPasswordPanel() {
  if (!requireTeacherAuth()) return;
  clearInterval(timerId);
  app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <div class="user-pill">🔐 Keamanan Guru V30</div>
        <div class="row-actions">
          <button class="secondary-btn" onclick="renderTeacherPanel()">Kembali ke Dashboard Guru</button>
        </div>
      </div>
      <section class="panel" style="max-width: 720px; margin: 0 auto;">
        <span class="brand-kicker">🔐 Password Panel Guru</span>
        <h2>Ganti Password Guru</h2>
        <p class="lead">Gunakan fitur ini untuk mengganti password akses panel guru pada perangkat ini. Password baru disimpan sebagai hash lokal, bukan sebagai teks biasa.</p>
        ${isTeacherUsingInitialPassword() ? `<div class="notice-card warning"><b>Rekomendasi:</b> password guru masih memakai pengaturan awal. Ganti password sebelum game dibagikan kepada siswa.</div>` : `<div class="notice-card success"><b>Status:</b> password guru sudah pernah diganti pada perangkat ini.</div>`}
        <div class="field full">
          <label>Password lama</label>
          <input id="oldTeacherPassword" type="password" placeholder="Masukkan password lama">
        </div>
        <div class="field full">
          <label>Password baru</label>
          <input id="newTeacherPassword" type="password" placeholder="Minimal 6 karakter">
        </div>
        <div class="field full">
          <label>Ulangi password baru</label>
          <input id="confirmTeacherPassword" type="password" placeholder="Ulangi password baru">
        </div>
        <div class="auth-actions" style="margin-top: 14px;">
          <button class="primary-btn" onclick="changeTeacherPassword()">Simpan Password Baru</button>
          <button class="secondary-btn" onclick="renderTeacherPanel()">Batal</button>
        </div>
        <div class="teacher-recovery-section">
          <h3>Kode Pemulihan Guru</h3>
          ${renderTeacherRecoveryStatusCard()}
        </div>
        <p class="muted" style="margin-top: 16px;">Catatan: fitur ini meningkatkan keamanan untuk pemakaian lokal. Untuk penggunaan online, data nilai dikirim ke Google Sheets melalui Apps Script. Akses panel guru tetap dilindungi password lokal.</p>
      </section>
    </div>
  `;
}

function changeTeacherPassword() {
  if (!requireTeacherAuth()) return;
  const oldPassword = document.getElementById("oldTeacherPassword").value.trim();
  const newPassword = document.getElementById("newTeacherPassword").value.trim();
  const confirmPassword = document.getElementById("confirmTeacherPassword").value.trim();
  if (!oldPassword || !newPassword || !confirmPassword) {
    toast("Lengkapi password lama, password baru, dan konfirmasi password.");
    return;
  }
  if (!verifyTeacherPassword(oldPassword)) {
    toast("Password lama salah.");
    return;
  }
  if (newPassword.length < 6) {
    toast("Password baru minimal 6 karakter.");
    return;
  }
  if (newPassword !== confirmPassword) {
    toast("Konfirmasi password baru belum sama.");
    return;
  }
  localStorage.setItem(TEACHER_PASSWORD_HASH_KEY, hashTeacherPassword(newPassword));
  sessionStorage.setItem(TEACHER_SESSION_KEY, "active");
  const recoveryCode = saveNewTeacherRecoveryCode();
  toast("Password guru berhasil diganti. Simpan kode pemulihan.");
  renderTeacherRecoveryCodePanel(recoveryCode, "Password guru berhasil diganti.");
}


function getScoresForCurrentUser() {
  if (!currentUser) return [];
  return getScores().filter(row => row.studentId === currentUser.id);
}

function getBestLevelResult(levelId) {
  const rows = getScoresForCurrentUser().filter(row => Number(row.levelId) === Number(levelId));
  if (!rows.length) return null;
  return rows.sort((a, b) => {
    const byPercent = Number(b.percent || 0) - Number(a.percent || 0);
    if (byPercent !== 0) return byPercent;
    return Number(b.score || 0) - Number(a.score || 0);
  })[0];
}

function getStarsFromPercent(percent) {
  const value = Number(percent || 0);
  if (value >= 90) return 3;
  if (value >= 75) return 2;
  if (value >= 60) return 1;
  return 0;
}

function getLevelStars(levelId) {
  const best = getBestLevelResult(levelId);
  return best ? Number(best.stars ?? getStarsFromPercent(best.percent)) : 0;
}

function starHtml(stars = 0) {
  const count = Number(stars || 0);
  return `<span class="stars" aria-label="${count} bintang">${[1,2,3].map(n => `<span class="${n <= count ? "on" : "off"}">★</span>`).join("")}</span>`;
}

function getDashboardGroups() {
  const groupNames = ["10", "11", "12", "Bonus"];
  return groupNames.map(classLevel => ({
    classLevel,
    story: STORY_ARCS[classLevel] || STORY_ARCS.Bonus,
    items: LEVELS.filter(level => level.classLevel === classLevel).sort((a, b) => a.id - b.id)
  }));
}

function hasPassedLevel(levelId) {
  return getLevelStars(levelId) > 0;
}


function getPracticeRecords() {
  return JSON.parse(localStorage.getItem(PRACTICE_KEY) || "[]");
}

function savePracticeRecords(records) {
  localStorage.setItem(PRACTICE_KEY, JSON.stringify(records));
}

function getPracticeRecord(levelId) {
  if (!currentUser) return null;
  const rows = getPracticeRecords().filter(row => row.studentId === currentUser.id && Number(row.levelId) === Number(levelId));
  if (!rows.length) return null;
  return rows.sort((a, b) => Number(b.percent || 0) - Number(a.percent || 0))[0];
}

function savePracticeRecord(level, correct, total) {
  const percent = total ? Math.round((correct / total) * 100) : 0;
  const records = getPracticeRecords();
  const record = {
    id: `P${Date.now()}`,
    isoDate: new Date().toISOString(),
    date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }),
    studentId: currentUser.id,
    name: currentUser.name,
    classLevel: currentUser.classLevel,
    absent: currentUser.absent,
    levelId: level.id,
    levelTitle: level.titleId,
    qawaid: level.qawaid,
    correct,
    total,
    percent,
    status: percent >= 60 ? "Siap Battle" : "Perlu Mengulang"
  };
  records.push(record);
  savePracticeRecords(records);
  return record;
}

function getPracticeStatusHtml(levelId) {
  const record = getPracticeRecord(levelId);
  if (!record) return `<span class="badge practice-badge waiting">📘 Latihan belum dicoba</span>`;
  const icon = Number(record.percent || 0) >= 60 ? "✅" : "🔁";
  return `<span class="badge practice-badge done">${icon} Latihan ${record.percent}%</span>`;
}


function getV16Lesson(level) {
  return (level && level.v11Lesson) ? level.v11Lesson : {};
}
function getV16Words(level) {
  const words = [...(level.words || [])];
  const seen = new Set();
  return words.filter(word => {
    const key = `${normalizeArabic(word.ar)}|${String(word.id || "").toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function getV16Grammar(level) {
  const classGrammar = (typeof CLASS_GRAMMAR_BANK !== "undefined" && CLASS_GRAMMAR_BANK[level.classLevel]) ? CLASS_GRAMMAR_BANK[level.classLevel] : [];
  return [...(level.grammar || []), ...classGrammar];
}
function getV16OptionPool(level, key) {
  const local = getV16Words(level).map(w => w[key]).filter(Boolean);
  const global = GLOBAL_WORD_POOL.map(w => w[key]).filter(Boolean);
  return [...new Set([...local, ...global])];
}
function makeOptionsV16(correct, pool, count = 3) {
  const safePool = [...new Set(pool.filter(item => item && normalizeArabic(item) !== normalizeArabic(correct) && item !== correct))];
  return shuffle([correct, ...shuffle(safePool).slice(0, count)]);
}

function takeUniqueQuestionsV16(groups, total) {
  const selected = [];
  const usedConcepts = new Set();
  const usedPromptAnswer = new Set();

  function tryAdd(question) {
    const concept = question.concept || `${question.title}|${question.answer}`;
    const promptAnswer = `${question.title}|${question.prompt}|${question.answer}`;
    if (usedPromptAnswer.has(promptAnswer)) return false;
    if (question.avoidRepeat && usedConcepts.has(concept)) return false;
    usedPromptAnswer.add(promptAnswer);
    usedConcepts.add(concept);
    selected.push(question);
    return true;
  }

  groups.forEach(group => {
    shuffle(group.items).forEach(question => {
      if (selected.length < total && group.quota > 0 && tryAdd(question)) {
        group.quota -= 1;
      }
    });
  });

  const leftovers = groups.flatMap(group => group.items);
  shuffle(leftovers).forEach(question => {
    if (selected.length < total) tryAdd({ ...question, avoidRepeat: false });
  });

  return shuffle(selected).slice(0, total);
}
function getReadingQuestionsV16(level) {
  const lesson = getV16Lesson(level);
  const readingItems = (lesson.comprehension || []).map(item => ({
    type: "choice",
    title: "Pemahaman Bacaan",
    prompt: item.q,
    arabic: "",
    options: shuffle(item.options || []),
    answer: item.answer,
    note: item.note || "Jawaban dapat ditemukan dari teks bacaan.",
    speak: ""
  }));
  const dialogueItems = (lesson.dialogueQuestions || []).map(item => ({
    type: "choice",
    title: "Dialog Interaktif",
    prompt: item.q,
    arabic: "",
    options: shuffle(item.options || []),
    answer: item.answer,
    note: item.note || "Perhatikan konteks dialog.",
    speak: ""
  }));
  return [...readingItems, ...dialogueItems];
}
function getSentenceQuestionsV16(level) {
  const lesson = getV16Lesson(level);
  return (lesson.sentences || []).map(item => ({
    type: "build",
    title: "Susun Kalimat Arab",
    prompt: `Susun potongan kata menjadi kalimat yang sesuai: ${item.id}`,
    letters: shuffle(item.tokens || String(item.ar || "").split(/\s+/)),
    answer: (item.tokens || String(item.ar || "").split(/\s+/)).join(""),
    note: `Kalimat yang benar adalah ${item.ar}.`,
    speak: item.ar || ""
  }));
}

function buildPracticeQuestions(level) {
  const words = getV16Words(level);
  const meaningPool = getV16OptionPool(level, "id");
  const arabicPool = getV16OptionPool(level, "ar");

  const meaningItems = shuffle(words).map(word => ({
    prompt: "Apa arti dari mufradat berikut?",
    arabic: word.ar,
    options: makeOptionsV16(word.id, meaningPool, 3),
    answer: word.id,
    note: `${word.ar} berarti ${word.id}.`,
    concept: `word-${normalizeArabic(word.ar)}`,
    avoidRepeat: true
  }));

  const arabicItems = shuffle(words).map(word => ({
    prompt: `Pilih bahasa Arab dari arti: ${word.id}`,
    arabic: "",
    options: makeOptionsV16(word.ar, arabicPool, 3),
    answer: word.ar,
    note: `Bahasa Arab dari ${word.id} adalah ${word.ar}.`,
    concept: `word-${normalizeArabic(word.ar)}`,
    avoidRepeat: true
  }));

  const grammarItems = shuffle(getV16Grammar(level)).map(item => ({
    prompt: item.q,
    arabic: item.arabic || "",
    options: shuffle(item.options),
    answer: item.answer,
    note: item.note,
    concept: `grammar-${item.q}`,
    avoidRepeat: false
  }));

  const readingItems = shuffle(getReadingQuestionsV16(level)).map(item => ({
    prompt: item.prompt,
    arabic: item.arabic || "",
    options: shuffle(item.options),
    answer: item.answer,
    note: item.note,
    concept: `reading-${item.prompt}`,
    avoidRepeat: false
  }));

  return takeUniqueQuestionsV16([
    { quota: 3, items: meaningItems },
    { quota: 2, items: arabicItems },
    { quota: 3, items: grammarItems },
    { quota: 2, items: readingItems },
    { quota: 2, items: customQuestions }
  ], 10);
}

function renderPracticeHub(levelId) {
  const level = LEVELS.find(item => Number(item.id) === Number(levelId));
  if (!level) { toast("Level tidak ditemukan."); return; }
  if (!isLevelUnlocked(level)) { toast("Level ini masih terkunci."); return; }
  clearInterval(timerId);
  const scene = getScene(level.scene);
  const record = getPracticeRecord(level.id);
  const lesson = getV16Lesson(level);
  const words = getV16Words(level).slice(0, 16);
  const grammar = getV16Grammar(level).slice(0, 6);
  app.innerHTML = `
    <div class="lesson-screen scene-${scene.id}">
      <div class="lesson-card wide-lesson">
        <div class="row-actions" style="justify-content: space-between; margin-bottom: 12px;">
          <span class="brand-kicker">📘 Mode Latihan V30</span>
          ${musicControlsHtml()}
        </div>
        <div class="lesson-hero">
          <div>
            <div class="badge-row">
              <span class="badge">Level ${level.id}</span>
              <span class="badge">${scene.badge} ${scene.name}</span>
              <span class="badge">${escapeHtml(level.phase)}</span>
              ${record ? `<span class="badge">Latihan terbaik: ${record.percent}%</span>` : `<span class="badge">Latihan belum selesai</span>`}
              ${lesson.source ? `<span class="badge">📚 ${escapeHtml(lesson.source)}</span>` : ""}
            </div>
            <h1>${escapeHtml(level.titleId)}</h1>
            <div class="arabic story-arabic">${escapeHtml(level.titleAr)}</div>
            <p class="lead">Pelajari tujuan, teks bacaan, dialog, mufradat, qawaid, dan contoh soal sebelum battle. V30 menambahkan mode hafalan mufradat dan review jawaban salah agar siswa bisa belajar ulang lebih terarah.</p>
          </div>
          <div class="lesson-avatar-wrap">${avatarImgHtml("lesson-student-avatar", currentUser?.avatarIndex || 0, "battle")}</div>
        </div>

        <div class="lesson-grid v11-grid">
          <section class="lesson-panel">
            <h2>Tujuan Pembelajaran</h2>
            <ul class="objective-list">
              ${(lesson.objectives || []).map(item => `<li>${escapeHtml(item)}</li>`).join("") || "<li>Memahami materi bahasa Arab pada level ini.</li>"}
            </ul>
          </section>

          <section class="lesson-panel">
            <h2>Teks Bacaan</h2>
            ${lesson.readingTitle ? `<div class="arabic reading-title">${escapeHtml(lesson.readingTitle)}</div>` : ""}
            <div class="reading-box arabic">${escapeHtml(lesson.reading || "Teks bacaan belum tersedia untuk level bonus ini.")}</div>
          </section>

          <section class="lesson-panel">
            <h2>Dialog</h2>
            <div class="dialogue-box">
              ${(lesson.dialog || []).map(line => `
                <div class="dialogue-line">
                  <b>${escapeHtml(line[0])}</b>
                  <span class="arabic small">${escapeHtml(line[1])}</span>
                  <button class="small-btn" onclick="speakArabic(${jsArg(line[1])})">🔊</button>
                </div>
              `).join("") || `<p class="muted">Dialog belum tersedia untuk level bonus.</p>`}
            </div>
          </section>

          <section class="lesson-panel">
            <h2>Bank Mufradat</h2>
            <div class="vocab-grid">
              ${words.map(word => `
                <div class="vocab-card">
                  <div class="arabic small">${escapeHtml(word.ar)}</div>
                  <b>${escapeHtml(word.id)}</b>
                  <button class="small-btn" onclick="speakArabic(${jsArg(word.ar)})">🔊 Dengar</button>
                </div>
              `).join("")}
            </div>
          </section>

          <section class="lesson-panel">
            <h2>Ringkasan Qawaid</h2>
            <div class="qawaid-note"><b>${escapeHtml(level.qawaid)}</b><p>${escapeHtml(lesson.qawaidSummary || getQawaidHint(level))}</p></div>
            <div class="example-list">
              ${(lesson.examples || []).map(example => `<div class="arabic small example-card">${escapeHtml(example)}</div>`).join("")}
            </div>
          </section>

          <section class="lesson-panel">
            <h2>Contoh Soal</h2>
            <div class="grammar-list">
              ${grammar.map(item => `<div class="grammar-item"><b>${escapeHtml(item.q)}</b><p>${escapeHtml(item.note)}</p></div>`).join("")}
            </div>
          </section>
        </div>

        <div class="lesson-actions">
          <button class="primary-btn" onclick="startPracticeQuiz(${level.id})">Mulai Latihan Cepat 10 Soal</button>
          <button class="secondary-btn" onclick="renderVocabFlashcards(${level.id})">Mode Hafalan Mufradat</button>
          <button class="secondary-btn" onclick="renderWrongReviewMode(${level.id})">Review Jawaban Salah</button>
          <button class="secondary-btn" onclick="startLevel(${level.id})">Masuk Battle 15 Ronde Variatif</button>
          <button class="secondary-btn" onclick="startExamLevel(${level.id})">Mode Ujian</button>
          <button class="secondary-btn" onclick="startRemedialLevel(${level.id})">Mode Remedial</button>
          <button class="secondary-btn" onclick="renderStoryIntro(${level.id})">Kembali ke Cerita</button>
        </div>
      </div>
    </div>
  `;
}

function getQawaidHint(level) {
  const text = String(level.qawaid || "").toLowerCase();
  if (text.includes("dhamir")) return "Perhatikan kata ganti untuk orang pertama, kedua, dan ketiga. Dhamir harus sesuai dengan subjek kalimat.";
  if (text.includes("mufrad") || text.includes("mutsanna") || text.includes("jamak")) return "Bedakan bentuk satu, dua, dan banyak. Dalam bahasa Arab, perubahan jumlah dapat mengubah bentuk kata.";
  if (text.includes("fi'il") || text.includes("mudhari") || text.includes("madhi")) return "Perhatikan bentuk kata kerja, waktu kejadian, dan subjek yang melakukan pekerjaan.";
  if (text.includes("istifham")) return "Adawatul istifham digunakan untuk membentuk pertanyaan, seperti apa, di mana, kapan, siapa, dan berapa.";
  if (text.includes("zharaf")) return "Zharaf membantu menerangkan waktu atau tempat terjadinya suatu perbuatan.";
  if (text.includes("na'at") || text.includes("idhafah")) return "Na'at menjelaskan sifat, sedangkan idhafah menunjukkan hubungan penyandaran atau kepemilikan.";
  if (text.includes("majhul")) return "Mabni ma'lum menunjukkan pelaku diketahui, sedangkan mabni majhul mendekati bentuk pasif.";
  if (text.includes("tafdhil")) return "Isim tafdhil menyatakan makna lebih atau paling dengan pola tertentu seperti أفعل.";
  return "Baca pola soal dan catatan qawaid, lalu bandingkan pilihan jawaban secara teliti sebelum memilih.";
}

function startPracticeQuiz(levelId) {
  const level = LEVELS.find(item => Number(item.id) === Number(levelId));
  if (!level) return;
  currentPractice = {
    level,
    questions: buildPracticeQuestions(level),
    index: 0,
    correct: 0,
    answers: []
  };
  renderPracticeQuestion();
}

function renderPracticeQuestion() {
  if (!currentPractice) return;
  const scene = getScene(currentPractice.level.scene);
  const question = currentPractice.questions[currentPractice.index];
  app.innerHTML = `
    <div class="lesson-screen scene-${scene.id}">
      <div class="practice-card">
        <div class="row-actions" style="justify-content: space-between; margin-bottom: 12px;">
          <span class="brand-kicker">📝 Latihan Cepat</span>
          ${musicControlsHtml()}
        </div>
        <div class="practice-progress">
          <span>Pertanyaan ${currentPractice.index + 1}/${currentPractice.questions.length}</span>
          <span>Benar sementara: ${currentPractice.correct}</span>
        </div>
        <h2>${escapeHtml(question.prompt)}</h2>
        ${question.arabic ? `<div class="arabic practice-arabic">${escapeHtml(question.arabic)}</div>` : ""}
        <div class="choice-grid">
          ${question.options.map(option => `<button class="choice-btn ${/^[\u0600-\u06FF\s]+$/.test(option) ? "arabic small" : ""}" onclick="answerPractice(${jsArg(option)})">${escapeHtml(option)}</button>`).join("")}
        </div>
        <div id="practiceFeedback" class="feedback">Pilih jawaban. Latihan ini aman, tidak mengurangi nyawa.</div>
        <div class="lesson-actions">
          <button class="secondary-btn" onclick="renderPracticeHub(${currentPractice.level.id})">Keluar Latihan</button>
        </div>
      </div>
    </div>
  `;
}

function answerPractice(option) {
  if (!currentPractice) return;
  const question = currentPractice.questions[currentPractice.index];
  const correct = normalizeArabic(option) === normalizeArabic(question.answer) || option === question.answer;
  const feedback = document.getElementById("practiceFeedback");
  document.querySelectorAll(".choice-btn").forEach(button => button.disabled = true);
  if (correct) {
    currentPractice.correct += 1;
    playSfx("attack");
    if (feedback) {
      feedback.className = "feedback good";
      feedback.textContent = currentRunMode === "exam" ? "Jawaban tercatat." : `Benar. ${question.note}`;
    }
  } else {
    playSfx("hurt");
    if (feedback) {
      feedback.className = "feedback bad";
      feedback.textContent = `Belum tepat. Jawaban benar: ${question.answer}. ${question.note}`;
    }
  }
  currentPractice.answers.push({ prompt: question.prompt, answer: option, correct });
  setTimeout(() => {
    currentPractice.index += 1;
    if (currentPractice.index >= currentPractice.questions.length) {
      finishPracticeQuiz();
      return;
    }
    renderPracticeQuestion();
  }, 1200);
}

function finishPracticeQuiz() {
  if (!currentPractice) return;
  const total = currentPractice.questions.length;
  const record = savePracticeRecord(currentPractice.level, currentPractice.correct, total);
  const level = currentPractice.level;
  const scene = getScene(level.scene);
  const ready = record.percent >= 60;
  app.innerHTML = `
    <div class="lesson-screen scene-${scene.id}">
      <div class="practice-result-card">
        <span class="brand-kicker">📘 Hasil Latihan</span>
        <h1>${ready ? "Siap Masuk Battle" : "Perlu Mengulang Latihan"}</h1>
        <p class="lead">Skor latihan kamu adalah <b>${record.correct}/${record.total}</b> atau <b>${record.percent}%</b>. ${ready ? "Kamu sudah cukup siap menghadapi Monster Qawaid." : "Ulangi bank mufradat dan qawaid agar lebih siap."}</p>
        <div class="practice-result-grid">
          <div><b>Level</b><br>${escapeHtml(level.titleId)}</div>
          <div><b>Qawaid</b><br>${escapeHtml(level.qawaid)}</div>
          <div><b>Status</b><br>${escapeHtml(record.status)}</div>
        </div>
        <div class="lesson-actions">
          <button class="primary-btn" onclick="startLevel(${level.id})">Masuk Battle</button>
          <button class="secondary-btn" onclick="renderPracticeHub(${level.id})">Ulangi Materi</button>
          <button class="secondary-btn" onclick="renderDashboard()">Kembali ke Peta</button>
        </div>
      </div>
    </div>
  `;
  currentPractice = null;
}


function buildVocabFlashcards(level) {
  return getV16Words(level).map((word, index) => ({
    id: `${level.id}-${index}-${normalizeArabic(word.ar)}`,
    arabic: word.ar,
    meaning: word.id,
    note: `${word.ar} berarti ${word.id}.`
  }));
}

function ensureFlashcardState(levelId) {
  const level = LEVELS.find(item => Number(item.id) === Number(levelId));
  if (!level) return null;
  if (!currentFlashcards || Number(currentFlashcards.level.id) !== Number(levelId)) {
    currentFlashcards = {
      level,
      cards: buildVocabFlashcards(level),
      index: 0,
      flipped: false,
      learned: new Set()
    };
  }
  return currentFlashcards;
}

function renderVocabFlashcards(levelId, index = null, flipped = false) {
  const state = ensureFlashcardState(levelId);
  if (!state) { toast("Level tidak ditemukan."); return; }
  if (!state.cards.length) { toast("Mufradat pada level ini belum tersedia."); return; }
  if (index !== null) state.index = Math.max(0, Math.min(state.cards.length - 1, Number(index || 0)));
  state.flipped = Boolean(flipped);
  const level = state.level;
  const scene = getScene(level.scene);
  const card = state.cards[state.index];
  const learnedCount = state.learned.size;
  app.innerHTML = `
    <div class="lesson-screen scene-${scene.id}">
      <div class="practice-card flashcard-mode-card">
        <div class="row-actions" style="justify-content: space-between; margin-bottom: 12px;">
          <span class="brand-kicker">🧠 Mode Hafalan Mufradat V30</span>
          ${musicControlsHtml()}
        </div>
        <div class="practice-progress">
          <span>Kartu ${state.index + 1}/${state.cards.length}</span>
          <span>Sudah dikuasai: ${learnedCount}/${state.cards.length}</span>
        </div>
        <h2>${escapeHtml(level.titleId)}</h2>
        <p class="muted">Klik kartu untuk membalik antara kata Arab dan arti. Mode ini tidak menambah nilai, tetapi membantu siswa menghafal sebelum latihan, battle, atau ujian.</p>
        <button class="flashcard-face ${state.flipped ? "flipped" : ""}" onclick="flipVocabFlashcard()">
          ${state.flipped ? `
            <span class="flash-label">Arti</span>
            <strong>${escapeHtml(card.meaning)}</strong>
            <small>${escapeHtml(card.note)}</small>
          ` : `
            <span class="flash-label">Mufradat</span>
            <strong class="arabic flash-arabic">${escapeHtml(card.arabic)}</strong>
            <small>Klik untuk melihat arti.</small>
          `}
        </button>
        <div class="lesson-actions flashcard-actions">
          <button class="secondary-btn" onclick="moveVocabFlashcard(-1)">Sebelumnya</button>
          <button class="secondary-btn" onclick="speakArabic(${jsArg(card.arabic)})">🔊 Dengar</button>
          <button class="secondary-btn" onclick="markCurrentFlashcardLearned()">Saya Sudah Hafal</button>
          <button class="secondary-btn" onclick="moveVocabFlashcard(1)">Berikutnya</button>
        </div>
        <div class="lesson-actions">
          <button class="primary-btn" onclick="startPracticeQuiz(${level.id})">Lanjut Latihan Cepat</button>
          <button class="secondary-btn" onclick="startLevel(${level.id})">Masuk Battle</button>
          <button class="secondary-btn" onclick="renderPracticeHub(${level.id})">Kembali ke Materi</button>
          <button class="secondary-btn" onclick="renderDashboard()">Kembali ke Peta</button>
        </div>
      </div>
    </div>
  `;
}

function flipVocabFlashcard() {
  if (!currentFlashcards) return;
  renderVocabFlashcards(currentFlashcards.level.id, currentFlashcards.index, !currentFlashcards.flipped);
}

function moveVocabFlashcard(delta) {
  if (!currentFlashcards) return;
  const next = (currentFlashcards.index + Number(delta || 0) + currentFlashcards.cards.length) % currentFlashcards.cards.length;
  renderVocabFlashcards(currentFlashcards.level.id, next, false);
}

function markCurrentFlashcardLearned() {
  if (!currentFlashcards) return;
  const card = currentFlashcards.cards[currentFlashcards.index];
  currentFlashcards.learned.add(card.id);
  toast("Kartu ditandai sudah hafal.");
  moveVocabFlashcard(1);
}

function getWrongReviewItems(levelId) {
  const rows = getUserLevelResults(levelId);
  const seen = new Set();
  const items = [];
  rows.forEach(row => {
    (row.wrongDetails || []).forEach(detail => {
      const key = `${detail.category}|${detail.prompt}|${detail.answer}`;
      if (seen.has(key)) return;
      seen.add(key);
      items.push({
        date: row.date || "-",
        modeLabel: row.modeLabel || row.mode || "Latihan",
        category: detail.category || "Soal",
        title: detail.title || detail.category || "Soal",
        prompt: detail.prompt || "",
        arabic: detail.arabic || "",
        selected: detail.selected || "",
        answer: detail.answer || "",
        note: detail.note || ""
      });
    });
  });
  return items.slice(0, 20);
}

function renderWrongReviewMode(levelId) {
  const level = LEVELS.find(item => Number(item.id) === Number(levelId));
  if (!level) { toast("Level tidak ditemukan."); return; }
  const scene = getScene(level.scene);
  const items = getWrongReviewItems(level.id);
  app.innerHTML = `
    <div class="lesson-screen scene-${scene.id}">
      <div class="lesson-card wide-lesson">
        <div class="row-actions" style="justify-content: space-between; margin-bottom: 12px;">
          <span class="brand-kicker">🔎 Review Jawaban Salah V30</span>
          ${musicControlsHtml()}
        </div>
        <div class="lesson-hero">
          <div>
            <div class="badge-row">
              <span class="badge">Level ${level.id}</span>
              <span class="badge">${escapeHtml(level.titleId)}</span>
              <span class="badge">Kesalahan unik: ${items.length}</span>
            </div>
            <h1>Review Kesalahan</h1>
            <p class="lead">Mode ini mengambil jawaban salah dari riwayat battle, ujian, dan remedial siswa. Tujuannya membantu siswa membaca ulang kesalahan sebelum mencoba lagi.</p>
          </div>
          <div class="lesson-avatar-wrap">${avatarImgHtml("review-student-avatar", currentUser?.avatarIndex || 0, "battle")}</div>
        </div>
        ${items.length ? `
          <div class="review-grid">
            ${items.map(item => `
              <article class="review-card">
                <div class="badge-row">
                  <span class="badge">${escapeHtml(item.category)}</span>
                  <span class="badge">${escapeHtml(item.modeLabel)}</span>
                  <span class="badge">${escapeHtml(item.date)}</span>
                </div>
                <h3>${escapeHtml(item.prompt)}</h3>
                ${item.arabic ? `<div class="arabic small review-arabic">${escapeHtml(item.arabic)}</div>` : ""}
                <p><b>Jawaban siswa:</b> ${escapeHtml(item.selected || "-")}</p>
                <p><b>Jawaban benar:</b> ${escapeHtml(item.answer || "-")}</p>
                ${item.note ? `<p class="muted">${escapeHtml(item.note)}</p>` : ""}
              </article>
            `).join("")}
          </div>
        ` : `
          <div class="empty-state-card">
            <h2>Belum ada jawaban salah untuk level ini.</h2>
            <p class="muted">Siswa dapat mencoba latihan cepat atau battle terlebih dahulu. Setelah ada kesalahan, daftar review akan muncul di sini.</p>
          </div>
        `}
        <div class="lesson-actions">
          <button class="primary-btn" onclick="startRemedialLevel(${level.id})">Mulai Remedial Terarah</button>
          <button class="secondary-btn" onclick="startPracticeQuiz(${level.id})">Latihan Cepat</button>
          <button class="secondary-btn" onclick="renderPracticeHub(${level.id})">Kembali ke Materi</button>
          <button class="secondary-btn" onclick="renderDashboard()">Kembali ke Peta</button>
        </div>
      </div>
    </div>
  `;
}

function isLevelUnlocked(level) {
  if (!currentUser) return false;
  if (level.classLevel !== "Bonus" && String(level.classLevel) !== String(currentUser.classLevel)) {
    return false;
  }
  const groupLevels = LEVELS.filter(item => item.classLevel === level.classLevel).sort((a, b) => a.id - b.id);
  const index = groupLevels.findIndex(item => item.id === level.id);
  if (index <= 0) {
    if (level.classLevel === "Bonus") {
      return getScoresForCurrentUser().some(row => Number(row.percent || 0) >= 60);
    }
    return true;
  }
  const previous = groupLevels[index - 1];
  return hasPassedLevel(previous.id);
}

function getLevelStory(level) {
  const scene = getScene(level.scene);
  const arc = STORY_ARCS[level.classLevel] || STORY_ARCS.Bonus;
  return {
    arc,
    scene,
    chapter: `Misi ${level.id}: ${level.titleId}`,
    text: `${arc.missionPrefix} Wilayah ${scene.name} sedang dijaga oleh Monster Qawaid yang mengacaukan materi ${level.qawaid}.`,
    objective: `Selesaikan minimal satu bintang untuk membuka misi berikutnya. Raih tiga bintang dengan nilai 90 ke atas.`
  };
}


function getModeConfig(mode, level) {
  const baseTimer = effectiveTimer(level);
  const baseLives = effectiveLives(level);
  if (mode === "exam") {
    return {
      key: "exam",
      label: "Mode Ujian",
      badge: "🧪",
      rounds: 20,
      timer: Math.max(55, baseTimer - 20),
      lives: 999,
      feedback: "delayed",
      showAudio: false,
      backTarget: "story",
      passScore: 75
    };
  }
  if (mode === "remedial") {
    return {
      key: "remedial",
      label: "Mode Remedial",
      badge: "🔁",
      rounds: 10,
      timer: baseTimer + 35,
      lives: Math.max(baseLives + 3, 8),
      feedback: "full",
      showAudio: true,
      backTarget: "practice",
      passScore: 60
    };
  }
  return {
    key: "battle",
    label: "Battle",
    badge: "⚔️",
    rounds: APP_CONFIG.roundsPerLevel,
    timer: baseTimer,
    lives: baseLives,
    feedback: "full",
    showAudio: true,
    backTarget: "dashboard",
    passScore: 60
  };
}

function getModeLabel(mode = currentRunMode) {
  return getModeConfig(mode, currentLevel || {}).label;
}

function getModeBadge(mode = currentRunMode) {
  const config = getModeConfig(mode, currentLevel || {});
  return `${config.badge} ${config.label}`;
}

function getUserLevelResults(levelId) {
  if (!currentUser) return [];
  return getScores()
    .filter(row => row.studentId === currentUser.id && Number(row.levelId) === Number(levelId))
    .sort((a, b) => new Date(b.isoDate) - new Date(a.isoDate));
}

function getRemedialFocus(levelId) {
  const rows = getUserLevelResults(levelId);
  const weak = rows.find(row => row.weakCategory && row.weakCategory !== "-");
  if (weak) return weak.weakCategory;
  const category = {};
  rows.forEach(row => {
    Object.entries(row.categoryStats || {}).forEach(([name, stat]) => {
      if (!category[name]) category[name] = { total: 0, correct: 0, wrong: 0 };
      category[name].total += Number(stat.total || 0);
      category[name].correct += Number(stat.correct || 0);
      category[name].wrong += Number(stat.wrong || 0);
    });
  });
  return getWeakCategoryFromStats(category);
}

function generateRemedialQuestionBank(level) {
  const focus = getRemedialFocus(level.id);
  currentRemedialFocus = focus || "-";
  const pool = generateQuestionBank(level, 40);
  const focused = pool.filter(question => getQuestionCategory(question) === focus);
  const fallback = pool.filter(question => getQuestionCategory(question) !== focus);
  const selected = [...shuffle(focused), ...shuffle(fallback)];
  return selected.slice(0, getModeConfig("remedial", level).rounds);
}

function getExamInstructions(level) {
  return `
    <div class="exam-rules">
      <h3>Aturan Mode Ujian</h3>
      <ul>
        <li>Tidak ada petunjuk pelafalan saat soal berlangsung.</li>
        <li>Umpan balik detail diberikan setelah ujian selesai.</li>
        <li>Nilai minimal lulus ujian adalah 75.</li>
        <li>Data ujian masuk ke dashboard guru.</li>
      </ul>
    </div>
  `;
}

function startExamLevel(levelId) {
  startModeLevel(levelId, "exam");
}

function startRemedialLevel(levelId) {
  startModeLevel(levelId, "remedial");
}

function renderStoryIntro(levelId) {
  const level = LEVELS.find(item => Number(item.id) === Number(levelId));
  if (!level) {
    toast("Level tidak ditemukan.");
    return;
  }
  if (!isLevelUnlocked(level)) {
    toast("Level ini masih terkunci. Selesaikan level sebelumnya terlebih dahulu.");
    return;
  }
  clearInterval(timerId);
  const story = getLevelStory(level);
  const best = getBestLevelResult(level.id);
  const stars = getLevelStars(level.id);
  const monster = MONSTER_SPRITES[level.id % MONSTER_SPRITES.length];
  app.innerHTML = `
    <div class="story-screen scene-${story.scene.id}">
      <div class="story-card">
        <div class="row-actions" style="justify-content: space-between; margin-bottom: 12px;">
          <span class="brand-kicker">📜 Story Mode</span>
          ${musicControlsHtml()}
        </div>
        <div class="story-layout">
          <div class="story-copy">
            <div class="badge-row">
              <span class="badge">${story.scene.badge} ${story.scene.name}</span>
              <span class="badge">Level ${level.id}</span>
              <span class="badge">${escapeHtml(level.phase)}</span>
              <span class="badge">${starHtml(stars)}</span>
            </div>
            <h1>${escapeHtml(story.chapter)}</h1>
            <div class="arabic story-arabic">${escapeHtml(level.titleAr)}</div>
            <p class="lead">${escapeHtml(story.text)}</p>
            <p><b>Tujuan misi:</b> ${escapeHtml(story.objective)}</p>
            <p><b>Qawaid:</b> ${escapeHtml(level.qawaid)}</p>
            ${best ? `<div class="mission-best">Rekor terbaikmu: nilai ${best.percent}, akurasi ${best.accuracy}%, ${starHtml(stars)}</div>` : `<div class="mission-best">Belum ada rekor pada level ini.</div>`}
            <div class="row-actions">
              <button class="primary-btn" onclick="renderPracticeHub(${level.id})">Buka Latihan Pre-Battle</button>
              <button class="secondary-btn" onclick="startLevel(${level.id})">Langsung Battle</button>
              <button class="secondary-btn" onclick="startExamLevel(${level.id})">Mode Ujian</button>
              <button class="secondary-btn" onclick="startRemedialLevel(${level.id})">Mode Remedial</button>
              <button class="secondary-btn" onclick="renderDashboard()">Kembali ke Peta</button>
            </div>
          </div>
          <div class="story-duel">
            ${avatarImgHtml("story-student-avatar", currentUser?.avatarIndex || 0, "battle")}
            <div class="versus-badge">VS</div>
            ${spriteHtml("story-monster-sprite", monster, "big")}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDashboard() {
  clearInterval(timerId);
  const grouped = getDashboardGroups();
  const userClass = String(currentUser.classLevel);
  const userResults = getScoresForCurrentUser();
  const completedCount = userResults.filter(row => Number(row.percent || 0) >= 60).length;
  const totalStars = LEVELS.reduce((sum, level) => sum + getLevelStars(level.id), 0);
  app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <div class="user-pill">🧑‍🎓 ${escapeHtml(currentUser.name)} · Kelas ${escapeHtml(currentUser.classLevel)} · Absen ${escapeHtml(currentUser.absent)}</div>
        <div class="row-actions">
          ${musicControlsHtml()}
          <button class="secondary-btn" onclick="renderTeacherLogin()">Login Guru</button>
          <button class="danger-btn" onclick="logout()">Keluar</button>
        </div>
      </div>

      <section class="panel story-panel">
        <span class="brand-kicker">🗺️ Story Mode V30</span>
        <h2>${escapeHtml((STORY_ARCS[userClass] || STORY_ARCS.Bonus).title)}</h2>
        <p class="lead">${escapeHtml((STORY_ARCS[userClass] || STORY_ARCS.Bonus).opening)}</p>
        <div class="badge-row">
          <span class="badge">Level tuntas: ${completedCount}</span>
          <span class="badge">Total bintang: ${totalStars}</span>
          <span class="badge">Aturan bintang: 60+ ★ · 75+ ★★ · 90+ ★★★</span>
          <span class="badge">🔒 Level terbuka bertahap</span>
          <span class="badge">📘 Latihan sebelum battle</span>
          <span class="badge">🧠 Hafalan mufradat V30</span>
          <span class="badge">🔎 Review jawaban salah</span>
        </div>
      </section>

      ${grouped.map(group => {
        const isPrimaryGroup = group.classLevel === userClass || group.classLevel === "Bonus";
        return `
          <section class="map-section ${isPrimaryGroup ? "" : "dimmed"}">
            <div class="map-heading">
              <div>
                <span class="brand-kicker">${group.classLevel === "Bonus" ? "✨ Bonus" : `Kelas ${group.classLevel}`}</span>
                <h2>${escapeHtml(group.story.title)}</h2>
                <p class="muted">${escapeHtml(group.story.subtitle)}</p>
              </div>
              ${group.classLevel !== "Bonus" && group.classLevel !== userClass ? `<span class="lock-note">Terkunci untuk siswa kelas ${escapeHtml(currentUser.classLevel)}</span>` : ""}
            </div>
            <div class="adventure-map">
              ${group.items.map((level, index) => {
                const scene = getScene(level.scene);
                const unlocked = isLevelUnlocked(level);
                const stars = getLevelStars(level.id);
                const best = getBestLevelResult(level.id);
                return `
                  <article class="map-node ${unlocked ? "unlocked" : "locked"} ${stars > 0 ? "completed" : ""}" style="--node-index:${index};">
                    <div class="map-pin">${unlocked ? scene.badge : "🔒"}</div>
                    <div class="map-card-content">
                      <div class="badge-row">
                        <span class="badge">Level ${level.id}</span>
                        <span class="badge">${scene.name}</span>
                        <span class="badge">${starHtml(stars)}</span>
                        ${getPracticeStatusHtml(level.id)}
                      </div>
                      <h3>${escapeHtml(level.titleId)}</h3>
                      <div class="arabic small">${escapeHtml(level.titleAr)}</div>
                      <p class="muted"><b>Qawaid:</b> ${escapeHtml(level.qawaid)}</p>
                      ${best ? `<p class="best-score">Rekor: nilai ${best.percent} · akurasi ${best.accuracy}%</p>` : `<p class="best-score">Belum dimainkan</p>`}
                      <div class="node-actions">
                        <button class="${unlocked ? "primary-btn" : "secondary-btn"}" ${unlocked ? `onclick="renderStoryIntro(${level.id})"` : "disabled"}>${unlocked ? "Buka Cerita" : "Terkunci"}</button>
                        ${unlocked ? `<button class="secondary-btn mini-action" onclick="renderVocabFlashcards(${level.id})">Hafalan</button>` : ""}
                      </div>
                    </div>
                  </article>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }).join("")}
    </div>
  `;
}


function logout() {
  currentUser = null;
  renderAuth();
}

function getOptionPool(level, key) {
  return getV16OptionPool(level, key);
}

function generateQuestionBank(level, requestedCount = APP_CONFIG.roundsPerLevel) {
  const words = getV16Words(level);
  const meaningPool = getV16OptionPool(level, "id");
  const arabicPool = getV16OptionPool(level, "ar");

  const meaningItems = shuffle(words).map(word => ({
    type: "choice",
    title: "Arti Mufradat",
    prompt: "Apa arti dari kata berikut?",
    arabic: word.ar,
    options: makeOptionsV16(word.id, meaningPool, 3),
    answer: word.id,
    note: `${word.ar} berarti ${word.id}.`,
    speak: word.ar,
    concept: `word-${normalizeArabic(word.ar)}`,
    avoidRepeat: true
  }));

  const arabicItems = shuffle(words).map(word => ({
    type: "choice",
    title: "Pilih Bahasa Arab",
    prompt: `Pilih bahasa Arab dari arti: ${word.id}`,
    arabic: "",
    options: makeOptionsV16(word.ar, arabicPool, 3),
    answer: word.ar,
    note: `Bahasa Arab dari ${word.id} adalah ${word.ar}.`,
    speak: "",
    concept: `word-${normalizeArabic(word.ar)}`,
    avoidRepeat: true
  }));

  const buildWordItems = shuffle(words).filter(word => word.ar.replace(/\s+/g, "").length <= 16).map(word => {
    const cleanWord = word.ar.replace(/\s+/g, "");
    return {
      type: "build",
      title: "Susun Kata Arab",
      prompt: `Susun huruf menjadi kata yang berarti: ${word.id}`,
      letters: shuffle([...cleanWord]),
      answer: cleanWord,
      note: `Jawaban yang benar adalah ${word.ar}.`,
      speak: "",
      concept: `word-${normalizeArabic(word.ar)}`,
      avoidRepeat: true
    };
  });

  const grammarItems = shuffle(getV16Grammar(level)).map(item => ({
    type: "choice",
    title: "Qawaid Battle",
    prompt: item.q,
    arabic: item.arabic || "",
    options: shuffle(item.options),
    answer: item.answer,
    note: item.note,
    speak: "",
    concept: `grammar-${item.q}`,
    avoidRepeat: false
  }));

  const readingItems = shuffle(getReadingQuestionsV16(level)).map(item => ({
    ...item,
    concept: `reading-${item.prompt}`,
    avoidRepeat: false
  }));

  const sentenceItems = shuffle(getSentenceQuestionsV16(level)).map(item => ({
    ...item,
    concept: `sentence-${item.answer}`,
    avoidRepeat: false
  }));

  const customItems = shuffle(getTeacherCustomQuestions(level)).map(item => ({
    ...item,
    title: item.title || "Soal Buatan Guru",
    concept: item.concept || `custom-${item.customId || item.prompt}`,
    avoidRepeat: false
  }));

  return takeUniqueQuestionsV16([
    { quota: 3, items: meaningItems },
    { quota: 2, items: arabicItems },
    { quota: 2, items: buildWordItems },
    { quota: 4, items: grammarItems },
    { quota: 3, items: readingItems },
    { quota: 1, items: sentenceItems },
    { quota: Math.min(4, Math.max(1, customItems.length)), items: customItems }
  ], requestedCount);
}

function startLevel(levelId) {
  startModeLevel(levelId, "battle");
}

function startModeLevel(levelId, mode = "battle") {
  currentLevel = LEVELS.find(level => Number(level.id) === Number(levelId));
  if (!currentLevel) {
    toast("Level tidak ditemukan.");
    return;
  }
  currentRunMode = mode;
  const config = getModeConfig(mode, currentLevel);
  if (mode === "remedial") {
    currentQuestions = generateRemedialQuestionBank(currentLevel);
  } else {
    currentQuestions = generateQuestionBank(currentLevel, config.rounds);
  }
  currentQuestionIndex = 0;
  selectedLetters = [];
  gameState = {
    score: 0,
    correct: 0,
    wrong: 0,
    lives: config.lives,
    maxLives: config.lives,
    enemyHp: currentQuestions.length,
    enemyMaxHp: currentQuestions.length,
    startedAt: Date.now(),
    finished: false,
    categoryStats: {},
    wrongDetails: [],
    mode: config.key,
    modeLabel: config.label,
    passScore: config.passScore,
    remedialFocus: mode === "remedial" ? currentRemedialFocus : "-"
  };
  timeLeft = config.timer;
  renderBattle();
  startTimer();
}

function startTimer() {
  clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft -= 1;
    updateBattleStats();
    if (timeLeft <= 0) {
      handleAnswer(null, false, true);
    }
  }, 1000);
}

function updateBattleStats() {
  const timer = document.getElementById("timerStat");
  const lives = document.getElementById("livesStat");
  const score = document.getElementById("scoreStat");
  const round = document.getElementById("roundStat");
  const playerHp = document.getElementById("playerHp");
  const enemyHp = document.getElementById("enemyHp");
  if (timer) timer.textContent = `${Math.max(timeLeft, 0)}s`;
  if (lives) lives.textContent = `${gameState.lives}/${gameState.maxLives}`;
  if (score) score.textContent = gameState.score;
  if (round) round.textContent = `${Math.min(currentQuestionIndex + 1, currentQuestions.length)}/${currentQuestions.length}`;
  if (playerHp) playerHp.style.width = `${Math.max(0, (gameState.lives / gameState.maxLives) * 100)}%`;
  if (enemyHp) enemyHp.style.width = `${Math.max(0, (gameState.enemyHp / gameState.enemyMaxHp) * 100)}%`;
}

function renderBattle() {
  const scene = getScene(currentLevel.scene);
  const monster = MONSTER_SPRITES[currentLevel.id % MONSTER_SPRITES.length];
  app.innerHTML = `
    <div class="battle-shell scene-${scene.id}">
      <div class="battle-top">
        <div>
          <b>${getModeBadge()} · Level ${currentLevel.id} · ${escapeHtml(currentLevel.titleId)}</b>
          <div class="muted">${scene.badge} ${scene.name} · ${escapeHtml(currentLevel.phase)} · Qawaid: ${escapeHtml(currentLevel.qawaid)}${currentRunMode === "remedial" ? ` · Fokus remedial: ${escapeHtml(currentRemedialFocus)}` : ""}</div>
        </div>
        <div class="stats">
          <span class="stat">⏱️ <span id="timerStat">${timeLeft}s</span></span>
          <span class="stat">❤️ <span id="livesStat">${gameState.lives}/${gameState.maxLives}</span></span>
          <span class="stat">⭐ <span id="scoreStat">${gameState.score}</span></span>
          <span class="stat">🎯 <span id="roundStat">1/${currentQuestions.length}</span></span>
          ${musicControlsHtml()}
          <button class="secondary-btn" onclick="pauseAndBack()">Kembali</button>
        </div>
      </div>
      <div class="battle-area">
        <div class="fighter-card player-card">
          <h3>${escapeHtml(currentUser.name)}</h3>
          ${avatarImgHtml("battle-student-avatar", currentUser?.avatarIndex || 0, "battle")}
          <div class="hpbar"><div id="playerHp" class="hpfill"></div></div>
          <b>${escapeHtml(getCurrentStudentAvatar().label)}</b>
        </div>
        <div class="question-card" id="questionCard"></div>
        <div class="fighter-card monster-card">
          <h3>Monster Qawaid</h3>
          ${spriteHtml("battle-monster-sprite", monster, "big")}
          <div class="hpbar"><div id="enemyHp" class="hpfill enemy"></div></div>
          <b>HP Monster</b>
        </div>
      </div>
    </div>
  `;
  renderQuestion();
  updateBattleStats();
}

function pauseAndBack() {
  clearInterval(timerId);
  renderDashboard();
}

function renderQuestion() {
  selectedLetters = [];
  const question = currentQuestions[currentQuestionIndex];
  const card = document.getElementById("questionCard");
  if (!question || !card) return;
  if (question.type === "choice") {
    card.innerHTML = `
      <div class="question-title">${escapeHtml(question.title)}</div>
      <h2>${escapeHtml(question.prompt)}</h2>
      ${question.arabic ? `<div class="arabic">${escapeHtml(question.arabic)}</div>` : ""}
      ${question.speak && getModeConfig(currentRunMode, currentLevel).showAudio ? `<button class="secondary-btn" onclick="speakArabic(${jsArg(question.speak)})" title="Audio memutar suara tanpa menampilkan teks jawaban.">🔊 Dengar Pelafalan</button>` : ""}
      <div class="choice-grid">
        ${question.options.map(option => `<button class="choice-btn ${/^[\u0600-\u06FF\s]+$/.test(option) ? "arabic small" : ""}" onclick="answerChoice(${jsArg(option)})">${escapeHtml(option)}</button>`).join("")}
      </div>
      <div id="feedback" class="feedback">${currentRunMode === "exam" ? "Mode ujian: pilih jawaban. Pembahasan muncul setelah ujian selesai." : "Pilih jawaban yang benar untuk menyerang monster."}</div>
    `;
  } else {
    card.innerHTML = `
      <div class="question-title">${escapeHtml(question.title)}</div>
      <h2>${escapeHtml(question.prompt)}</h2>
      <div class="answer-box arabic" id="builtAnswer">...</div>
      ${question.speak && getModeConfig(currentRunMode, currentLevel).showAudio ? `<button class="secondary-btn" onclick="speakArabic(${jsArg(question.speak)})" title="Audio memutar suara tanpa menampilkan teks jawaban.">🔊 Dengar Pelafalan</button>` : ""}
      <div class="letter-row">
        ${question.letters.map((letter, index) => `<button class="letter-tile" id="letter-${index}" onclick="pickLetter(${index})">${escapeHtml(letter)}</button>`).join("")}
      </div>
      <div class="answer-row">
        <button class="secondary-btn" onclick="undoLetter()">Hapus</button>
        <button class="danger-btn" onclick="clearLetters()">Ulangi</button>
        <button class="primary-btn" onclick="submitBuiltAnswer()">Serang</button>
      </div>
      <div id="feedback" class="feedback">${currentRunMode === "exam" ? "Mode ujian: susun jawaban. Pembahasan muncul setelah ujian selesai." : "Klik huruf atau potongan kata sampai membentuk jawaban yang benar."}</div>
    `;
  }
}

function speakArabic(text) {
  if (!text || !window.speechSynthesis) {
    toast("Audio pelafalan belum didukung browser ini.");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-SA";
  utterance.rate = 0.78;
  window.speechSynthesis.speak(utterance);
}

function answerChoice(option) {
  const question = currentQuestions[currentQuestionIndex];
  const correct = normalizeArabic(option) === normalizeArabic(question.answer) || option === question.answer;
  handleAnswer(option, correct, false);
}

function pickLetter(index) {
  const question = currentQuestions[currentQuestionIndex];
  const button = document.getElementById(`letter-${index}`);
  if (!button || button.disabled) return;
  selectedLetters.push({ index, letter: question.letters[index] });
  button.disabled = true;
  button.style.opacity = "0.45";
  updateBuiltAnswer();
}

function undoLetter() {
  const last = selectedLetters.pop();
  if (last) {
    const button = document.getElementById(`letter-${last.index}`);
    if (button) {
      button.disabled = false;
      button.style.opacity = "1";
    }
  }
  updateBuiltAnswer();
}

function clearLetters() {
  selectedLetters = [];
  document.querySelectorAll(".letter-tile").forEach(button => {
    button.disabled = false;
    button.style.opacity = "1";
  });
  updateBuiltAnswer();
}

function updateBuiltAnswer() {
  const box = document.getElementById("builtAnswer");
  if (box) box.textContent = selectedLetters.map(item => item.letter).join("") || "...";
}

function submitBuiltAnswer() {
  const question = currentQuestions[currentQuestionIndex];
  const answer = selectedLetters.map(item => item.letter).join("");
  const correct = normalizeArabic(answer) === normalizeArabic(question.answer);
  handleAnswer(answer, correct, false);
}


function getQuestionCategory(question) {
  const title = String(question?.title || question?.prompt || "Soal");
  if (title.includes("Mufradat")) return "Mufradat";
  if (title.includes("Pilih Bahasa Arab")) return "Pilih Arab";
  if (title.includes("Susun Kata")) return "Susun Kata";
  if (title.includes("Susun Kalimat")) return "Susun Kalimat";
  if (title.includes("Qawaid")) return "Qawaid";
  if (title.includes("Bacaan")) return "Pemahaman Bacaan";
  if (title.includes("Dialog")) return "Dialog";
  return title;
}

function updateQuestionAnalytics(question, answer, isCorrect, isTimeout) {
  if (!gameState) return;
  if (!gameState.categoryStats) gameState.categoryStats = {};
  if (!gameState.wrongDetails) gameState.wrongDetails = [];
  const category = getQuestionCategory(question);
  if (!gameState.categoryStats[category]) {
    gameState.categoryStats[category] = { total: 0, correct: 0, wrong: 0 };
  }
  gameState.categoryStats[category].total += 1;
  if (isCorrect) {
    gameState.categoryStats[category].correct += 1;
  } else {
    gameState.categoryStats[category].wrong += 1;
    gameState.wrongDetails.push({
      category,
      title: question.title || category,
      prompt: question.prompt || "",
      arabic: question.arabic || "",
      selected: isTimeout ? "Waktu habis" : String(answer || ""),
      answer: question.answer || "",
      note: question.note || ""
    });
  }
}

function getWeakCategoryFromStats(categoryStats = {}) {
  const entries = Object.entries(categoryStats)
    .filter(([, stat]) => Number(stat.total || 0) > 0)
    .map(([category, stat]) => ({
      category,
      total: Number(stat.total || 0),
      wrong: Number(stat.wrong || 0),
      accuracy: Math.round((Number(stat.correct || 0) / Math.max(1, Number(stat.total || 0))) * 100)
    }))
    .sort((a, b) => (b.wrong - a.wrong) || (a.accuracy - b.accuracy));
  return entries.length ? entries[0].category : "-";
}

function handleAnswer(answer, isCorrect, isTimeout) {
  clearInterval(timerId);
  const question = currentQuestions[currentQuestionIndex];
  updateQuestionAnalytics(question, answer, isCorrect, isTimeout);
  const feedback = document.getElementById("feedback");
  document.querySelectorAll("button").forEach(button => {
    if (!button.classList.contains("secondary-btn") && !button.classList.contains("danger-btn")) button.disabled = true;
  });
  if (isCorrect) {
    gameState.correct += 1;
    gameState.score += 10 + Math.min(5, Math.floor(timeLeft / 20));
    gameState.enemyHp -= 1;
    playSfx("attack");
    triggerAnimation(".player-card", "student-attack", 620);
    triggerAnimation(".monster-card", "monster-hit", 620);
    spawnBattleEffect("ضربة!", "good");
    if (feedback) {
      feedback.className = "feedback good";
      feedback.textContent = currentRunMode === "exam" ? "Jawaban tercatat." : `Benar. ${question.note}`;
    }
  } else {
    gameState.wrong += 1;
    gameState.lives -= 1;
    playSfx("hurt");
    triggerAnimation(".monster-card", "monster-attack", 620);
    triggerAnimation(".player-card", "player-hit", 620);
    spawnBattleEffect(isTimeout ? "انتهى الوقت!" : "خطأ!", "bad");
    if (feedback) {
      feedback.className = "feedback bad";
      feedback.textContent = currentRunMode === "exam" ? "Jawaban tercatat." : (isTimeout ? `Waktu habis. ${question.note}` : `Belum tepat. ${question.note}`);
    }
  }
  updateBattleStats();
  setTimeout(() => {
    if (currentRunMode !== "exam" && gameState.lives <= 0) {
      finishLevel(false);
      return;
    }
    currentQuestionIndex += 1;
    if (currentQuestionIndex >= currentQuestions.length || gameState.enemyHp <= 0) {
      if (isCorrect) {
        playSfx("collapse");
        triggerAnimation(".monster-card", "monster-collapse", 1050);
        spawnBattleEffect("هُزِمَ الوحش!", "win");
        setTimeout(() => finishLevel(true), 980);
      } else {
        finishLevel(true);
      }
      return;
    }
    timeLeft = getModeConfig(currentRunMode, currentLevel).timer;
    renderQuestion();
    updateBattleStats();
    startTimer();
  }, 1300);
}

function calculatePredicate(percent) {
  if (percent >= 90) return "Mumtaz atau Sangat Baik";
  if (percent >= 80) return "Jayyid Jiddan atau Baik Sekali";
  if (percent >= 70) return "Jayyid atau Baik";
  if (percent >= 60) return "Maqbul atau Cukup";
  return "Perlu Latihan Ulang";
}

function finishLevel(isWin) {
  clearInterval(timerId);
  if (isWin) playSfx("win");
  const duration = Math.round((Date.now() - gameState.startedAt) / 1000);
  const maxScore = currentQuestions.length * 15;
  const percent = Math.round((gameState.score / maxScore) * 100);
  const safePercent = Math.max(0, Math.min(100, percent));
  const stars = getStarsFromPercent(safePercent);
  const accuracy = Math.round((gameState.correct / currentQuestions.length) * 100);
  const modeConfig = getModeConfig(currentRunMode, currentLevel);
  const examPassed = currentRunMode === "exam" ? safePercent >= modeConfig.passScore : isWin;
  const result = {
    id: `R${Date.now()}`,
    date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }),
    isoDate: new Date().toISOString(),
    studentId: currentUser.id,
    name: currentUser.name,
    classLevel: currentUser.classLevel,
    absent: currentUser.absent,
    school: currentUser.school || APP_CONFIG.schoolDefault,
    major: currentUser.major || "Umum",
    levelId: currentLevel.id,
    levelTitle: currentLevel.titleId,
    levelArabic: currentLevel.titleAr,
    qawaid: currentLevel.qawaid,
    mode: currentRunMode,
    modeLabel: modeConfig.label,
    passScore: modeConfig.passScore,
    remedialFocus: gameState.remedialFocus || "-",
    score: gameState.score,
    maxScore,
    percent: safePercent,
    stars,
    accuracy,
    correct: gameState.correct,
    wrong: gameState.wrong,
    livesLeft: gameState.lives,
    duration,
    categoryStats: gameState.categoryStats || {},
    wrongDetails: gameState.wrongDetails || [],
    weakCategory: getWeakCategoryFromStats(gameState.categoryStats || {}),
    status: currentRunMode === "exam" ? (examPassed ? "Lulus Ujian" : "Perlu Remedial") : (currentRunMode === "remedial" ? (safePercent >= 60 ? "Remedial Selesai" : "Remedial Ulang") : (isWin ? "Menang" : "Belum Tuntas")),
    predicate: calculatePredicate(safePercent)
  };
  const scores = getScores();
  scores.push(result);
  saveScores(scores);
  autoUploadScoreV16(result);
  renderCertificate(result);
}

function renderCertificate(result) {
  clearInterval(timerId);
  const winText = result.mode === "exam" ? "telah mengikuti Mode Ujian" : (result.mode === "remedial" ? "telah mengikuti Mode Remedial" : (result.status === "Menang" ? "telah menyelesaikan level" : "telah mengikuti latihan level"));
  app.innerHTML = `
    <div class="certificate-wrap">
      <div class="row-actions no-print" style="margin-bottom: 14px; justify-content: center;">
        ${musicControlsHtml()}
        <button class="primary-btn" onclick="window.print()">Cetak Sertifikat</button>
        <button class="secondary-btn" onclick="renderDashboard()">Kembali ke Level</button>
        ${result.percent < 75 ? `<button class="secondary-btn" onclick="startRemedialLevel(${result.levelId})">Ikuti Remedial</button>` : ""}
        <button class="secondary-btn" onclick="renderTeacherLogin()">Login Guru</button>
      </div>
      <section class="certificate">
        <div class="brand-kicker">${APP_CONFIG.name}</div>
        <h1 class="cert-title">Sertifikat Hasil Belajar</h1>
        <p class="lead" style="margin: 12px auto; max-width: 680px;">Diberikan kepada pelajar berikut karena ${winText} dalam game pembelajaran interaktif bahasa Arab.</p>
        <div class="cert-name">${escapeHtml(result.name)}</div>
        <p><b>${escapeHtml(result.school || getSchoolName())}</b> · Kelas ${escapeHtml(result.classLevel)} · Absen ${escapeHtml(result.absent)} · Jurusan ${escapeHtml(result.major)}</p>
        <div class="arabic">${escapeHtml(result.levelArabic)}</div>
        <h2>${escapeHtml(result.levelTitle)}</h2>
        <div class="cert-grid">
          <div class="cert-box"><b>Skor</b><br>${result.score}/${result.maxScore}</div>
          <div class="cert-box"><b>Nilai</b><br>${result.percent}</div>
          <div class="cert-box"><b>Akurasi</b><br>${result.accuracy}%</div>
          <div class="cert-box"><b>Status</b><br>${escapeHtml(result.status)}</div>
          <div class="cert-box"><b>Mode</b><br>${escapeHtml(result.modeLabel || "Battle")}</div>
          <div class="cert-box"><b>Bintang</b><br>${starHtml(result.stars ?? getStarsFromPercent(result.percent))}</div>
        </div>
        <div class="predikat">Predikat: ${escapeHtml(result.predicate)}</div>
        <p style="margin-top: 28px;"><b>Materi Qawaid:</b> ${escapeHtml(result.qawaid)}</p>
        ${result.remedialFocus && result.remedialFocus !== "-" ? `<p><b>Fokus remedial:</b> ${escapeHtml(result.remedialFocus)}</p>` : ""}
        ${result.mode === "exam" ? `<p><b>KKM Mode Ujian:</b> ${result.passScore || 75}</p>` : ""}
        <p>Diterbitkan pada ${escapeHtml(result.date)}</p>
      </section>
    </div>
  `;
}


function percentSafe(value, total) {
  return total ? Math.round((value / total) * 100) : 0;
}


function isScoreCompleted(row) {
  const status = String(row?.status || "");
  return ["Menang", "Lulus Ujian", "Remedial Selesai"].includes(status) || Number(row?.percent || 0) >= Number(row?.passScore || 75);
}

function isScoreNeedsRemedial(row) {
  const status = String(row?.status || "");
  return ["Perlu Remedial", "Remedial Ulang", "Belum Tuntas"].includes(status) || Number(row?.percent || 0) < 60;
}

function getStudentAnalyticsKey(row) {
  return row.studentId || `${row.name || "Siswa"}-${row.classLevel || ""}-${row.absent || ""}`;
}

function getClassLevelCount(classLevel) {
  const relevant = LEVELS.filter(level => String(level.classLevel) === String(classLevel));
  return relevant.length || LEVELS.length;
}

function normalizeInsightText(value) {
  return String(value || "-").trim().replace(/\s+/g, " ");
}

function getTeacherAnalytics(rows) {
  const total = rows.length;
  const avg = total ? Math.round(rows.reduce((sum, row) => sum + Number(row.percent || 0), 0) / total) : 0;
  const completed = rows.filter(isScoreCompleted).length;
  const uniqueStudents = new Set(rows.map(getStudentAnalyticsKey)).size;
  const stars = rows.reduce((sum, row) => sum + Number(row.stars || 0), 0);
  const category = {};
  const levels = {};
  const students = {};
  const modes = {};
  const classes = {};
  const remedialStudents = {};
  const hardestQuestions = {};

  rows.forEach(row => {
    const percent = Number(row.percent || 0);
    const modeKey = row.modeLabel || "Battle";
    if (!modes[modeKey]) modes[modeKey] = { total: 0, score: 0, completed: 0 };
    modes[modeKey].total += 1;
    modes[modeKey].score += percent;
    if (isScoreCompleted(row)) modes[modeKey].completed += 1;

    const levelKey = `${row.levelId} · ${row.levelTitle}`;
    if (!levels[levelKey]) levels[levelKey] = { total: 0, score: 0, completed: 0, wrong: 0, students: new Set() };
    levels[levelKey].total += 1;
    levels[levelKey].score += percent;
    levels[levelKey].wrong += Number(row.wrong || 0);
    levels[levelKey].students.add(getStudentAnalyticsKey(row));
    if (isScoreCompleted(row)) levels[levelKey].completed += 1;

    const studentKey = `${row.name} · Kelas ${row.classLevel} · Absen ${row.absent}`;
    if (!students[studentKey]) {
      students[studentKey] = {
        key: getStudentAnalyticsKey(row),
        name: row.name || "Siswa",
        classLevel: row.classLevel || "-",
        absent: row.absent || "-",
        total: 0,
        score: 0,
        completed: 0,
        best: 0,
        stars: 0,
        levels: new Set(),
        completedLevels: new Set(),
        remedialCount: 0,
        latestIso: "",
        latestLevel: "-",
        latestStatus: "-",
        weakCategory: "-"
      };
    }
    const student = students[studentKey];
    student.total += 1;
    student.score += percent;
    student.best = Math.max(student.best, percent);
    student.stars += Number(row.stars || 0);
    student.levels.add(String(row.levelId || "-"));
    if (isScoreCompleted(row)) {
      student.completed += 1;
      student.completedLevels.add(String(row.levelId || "-"));
    }
    if (isScoreNeedsRemedial(row)) student.remedialCount += 1;
    if (!student.latestIso || String(row.isoDate || "") > student.latestIso) {
      student.latestIso = String(row.isoDate || "");
      student.latestLevel = `${row.levelId || "-"} · ${row.levelTitle || "-"}`;
      student.latestStatus = row.status || "-";
      student.weakCategory = row.weakCategory || "-";
    }

    const classKey = row.classLevel || "-";
    if (!classes[classKey]) classes[classKey] = { total: 0, score: 0, completed: 0, students: new Set(), remedial: 0, stars: 0 };
    classes[classKey].total += 1;
    classes[classKey].score += percent;
    classes[classKey].students.add(getStudentAnalyticsKey(row));
    classes[classKey].stars += Number(row.stars || 0);
    if (isScoreCompleted(row)) classes[classKey].completed += 1;
    if (isScoreNeedsRemedial(row)) classes[classKey].remedial += 1;

    if (isScoreNeedsRemedial(row)) {
      const key = getStudentAnalyticsKey(row);
      if (!remedialStudents[key]) remedialStudents[key] = { name: studentKey, count: 0, lowest: 100, latestIso: "", latestLevel: "-", latestStatus: "-", weakCategory: "-" };
      remedialStudents[key].count += 1;
      remedialStudents[key].lowest = Math.min(remedialStudents[key].lowest, percent);
      if (!remedialStudents[key].latestIso || String(row.isoDate || "") > remedialStudents[key].latestIso) {
        remedialStudents[key].latestIso = String(row.isoDate || "");
        remedialStudents[key].latestLevel = `${row.levelId || "-"} · ${row.levelTitle || "-"}`;
        remedialStudents[key].latestStatus = row.status || "-";
        remedialStudents[key].weakCategory = row.weakCategory || "-";
      }
    }

    Object.entries(row.categoryStats || {}).forEach(([name, stat]) => {
      if (!category[name]) category[name] = { total: 0, correct: 0, wrong: 0 };
      category[name].total += Number(stat.total || 0);
      category[name].correct += Number(stat.correct || 0);
      category[name].wrong += Number(stat.wrong || 0);
    });

    (row.wrongDetails || []).forEach(item => {
      const prompt = normalizeInsightText(item.prompt || item.arabic || item.title || "Soal tanpa teks");
      const answer = normalizeInsightText(item.answer || "-");
      const key = `${item.category || "Soal"}::${prompt}::${answer}`;
      if (!hardestQuestions[key]) {
        hardestQuestions[key] = {
          category: item.category || "Soal",
          prompt,
          answer,
          note: item.note || "-",
          wrong: 0,
          students: new Set(),
          levels: new Set(),
          samples: new Set()
        };
      }
      hardestQuestions[key].wrong += 1;
      hardestQuestions[key].students.add(getStudentAnalyticsKey(row));
      hardestQuestions[key].levels.add(`${row.levelId || "-"} · ${row.levelTitle || "-"}`);
      if (item.selected) hardestQuestions[key].samples.add(String(item.selected));
    });
  });

  return { total, avg, completed, uniqueStudents, stars, category, levels, students, modes, classes, remedialStudents, hardestQuestions };
}

function renderProgressBar(value, label = "") {
  const safe = Math.max(0, Math.min(100, Number(value || 0)));
  return `<div class="mini-bar" title="${escapeHtml(label)}"><span style="width:${safe}%"></span></div>`;
}

function getTeacherInsightRows(data) {
  const categoryRows = Object.entries(data.category)
    .map(([name, stat]) => ({
      name,
      total: stat.total,
      correct: stat.correct,
      wrong: stat.wrong,
      accuracy: percentSafe(stat.correct, stat.total)
    }))
    .sort((a, b) => (b.wrong - a.wrong) || (a.accuracy - b.accuracy));

  const levelRows = Object.entries(data.levels)
    .map(([name, stat]) => ({
      name,
      total: stat.total,
      avg: Math.round(stat.score / Math.max(1, stat.total)),
      completion: percentSafe(stat.completed, stat.total),
      wrong: stat.wrong,
      students: stat.students.size
    }))
    .sort((a, b) => a.avg - b.avg || b.wrong - a.wrong)
    .slice(0, 8);

  const studentRows = Object.entries(data.students)
    .map(([name, stat]) => ({
      name,
      classLevel: stat.classLevel,
      total: stat.total,
      avg: Math.round(stat.score / Math.max(1, stat.total)),
      best: stat.best,
      completion: percentSafe(stat.completed, stat.total),
      levelProgress: percentSafe(stat.completedLevels.size, getClassLevelCount(stat.classLevel)),
      completedLevels: stat.completedLevels.size,
      totalLevels: getClassLevelCount(stat.classLevel),
      remedialCount: stat.remedialCount,
      latestLevel: stat.latestLevel,
      latestStatus: stat.latestStatus,
      weakCategory: stat.weakCategory
    }))
    .sort((a, b) => (a.levelProgress - b.levelProgress) || (a.avg - b.avg))
    .slice(0, 10);

  const modeRows = Object.entries(data.modes || {})
    .map(([name, stat]) => ({
      name,
      total: stat.total,
      avg: Math.round(stat.score / Math.max(1, stat.total)),
      completion: percentSafe(stat.completed, stat.total)
    }))
    .sort((a, b) => b.total - a.total);

  const classRows = Object.entries(data.classes || {})
    .map(([name, stat]) => ({
      name,
      total: stat.total,
      students: stat.students.size,
      avg: Math.round(stat.score / Math.max(1, stat.total)),
      completion: percentSafe(stat.completed, stat.total),
      remedial: stat.remedial,
      stars: stat.stars
    }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true }));

  const remedialRows = Object.values(data.remedialStudents || {})
    .map(item => ({
      ...item,
      lowest: item.lowest === 100 ? 0 : item.lowest
    }))
    .sort((a, b) => b.count - a.count || a.lowest - b.lowest)
    .slice(0, 10);

  const hardestRows = Object.values(data.hardestQuestions || {})
    .map(item => ({
      ...item,
      studentsCount: item.students.size,
      levelsText: Array.from(item.levels).slice(0, 3).join(" · "),
      samplesText: Array.from(item.samples).slice(0, 3).join(" · ") || "-"
    }))
    .sort((a, b) => b.wrong - a.wrong || b.studentsCount - a.studentsCount)
    .slice(0, 10);

  return { categoryRows, levelRows, studentRows, modeRows, classRows, remedialRows, hardestRows };
}

function renderTeacherAnalytics(rows) {
  const data = getTeacherAnalytics(rows);
  const { categoryRows, levelRows, studentRows, modeRows, classRows, remedialRows, hardestRows } = getTeacherInsightRows(data);
  const completionPercent = percentSafe(data.completed, data.total);

  return `
    <div class="analytics-grid no-break">
      <div class="analytics-card"><span>Total Data</span><b>${data.total}</b><small>hasil permainan</small></div>
      <div class="analytics-card"><span>Siswa Terpantau</span><b>${data.uniqueStudents}</b><small>berdasarkan akun/identitas</small></div>
      <div class="analytics-card"><span>Rata-rata Nilai</span><b>${data.avg}</b><small>${renderProgressBar(data.avg, "rata-rata nilai")}</small></div>
      <div class="analytics-card"><span>Ketuntasan</span><b>${completionPercent}%</b><small>${data.completed} tuntas dari ${data.total}</small></div>
      <div class="analytics-card"><span>Butuh Remedial</span><b>${remedialRows.length}</b><small>siswa prioritas pendampingan</small></div>
      <div class="analytics-card"><span>Soal Sering Salah</span><b>${hardestRows.length}</b><small>berdasarkan rincian salah</small></div>
      <div class="analytics-card"><span>Total Bintang</span><b>${data.stars}</b><small>akumulasi capaian</small></div>
      <div class="analytics-card"><span>Bank Soal Guru</span><b>${getCustomQuestionStats().total}</b><small>soal tambahan aktif</small></div>
    </div>

    <div class="analytics-panels v30-analytics">
      <section class="analytics-panel wide-panel">
        <div class="panel-title-row">
          <h3>Rekap Per Kelas</h3>
          <button class="small-btn" onclick="downloadAnalyticsReportV30()">Download Analitik</button>
        </div>
        ${classRows.length ? `
          <div class="mini-table-wrap">
            <table class="mini-analytics-table">
              <thead><tr><th>Kelas</th><th>Siswa</th><th>Data</th><th>Rata-rata</th><th>Ketuntasan</th><th>Remedial</th><th>Bintang</th></tr></thead>
              <tbody>
                ${classRows.map(row => `
                  <tr>
                    <td><b>${escapeHtml(row.name)}</b></td>
                    <td>${row.students}</td>
                    <td>${row.total}</td>
                    <td>${row.avg}${renderProgressBar(row.avg, `kelas ${row.name}`)}</td>
                    <td>${row.completion}%</td>
                    <td>${row.remedial}</td>
                    <td>${row.stars}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        ` : `<p class="muted">Belum ada data kelas.</p>`}
      </section>

      <section class="analytics-panel">
        <h3>Progres Level per Siswa</h3>
        ${studentRows.length ? studentRows.map(row => `
          <div class="analysis-row insight-row">
            <div>
              <b>${escapeHtml(row.name)}</b>
              <small>Rata-rata ${row.avg} · level tuntas ${row.completedLevels}/${row.totalLevels} · remedial ${row.remedialCount}</small>
              <small>Terakhir: ${escapeHtml(row.latestLevel)} · ${escapeHtml(row.latestStatus)} · lemah di ${escapeHtml(row.weakCategory || "-")}</small>
            </div>
            ${renderProgressBar(row.levelProgress, `progres level ${row.name}`)}
          </div>
        `).join("") : `<p class="muted">Belum ada data siswa.</p>`}
      </section>

      <section class="analytics-panel">
        <h3>Siswa yang Perlu Remedial</h3>
        ${remedialRows.length ? remedialRows.map(row => `
          <div class="analysis-row insight-row warning-row">
            <div>
              <b>${escapeHtml(row.name)}</b>
              <small>${row.count} catatan remedial · nilai terendah ${row.lowest} · ${escapeHtml(row.latestStatus)}</small>
              <small>Level terakhir: ${escapeHtml(row.latestLevel)} · fokus: ${escapeHtml(row.weakCategory || "-")}</small>
            </div>
            ${renderProgressBar(Math.max(0, 100 - (row.count * 10)), `beban remedial ${row.name}`)}
          </div>
        `).join("") : `<p class="muted">Tidak ada siswa prioritas remedial pada filter ini.</p>`}
      </section>

      <section class="analytics-panel wide-panel">
        <h3>Soal yang Paling Sering Salah</h3>
        ${hardestRows.length ? hardestRows.map(row => `
          <div class="analysis-row hard-question-row">
            <div>
              <b>${escapeHtml(row.category)} · ${row.wrong} kali salah · ${row.studentsCount} siswa</b>
              <small>${escapeHtml(row.prompt)}</small>
              <small>Jawaban benar: ${escapeHtml(row.answer)} · Level: ${escapeHtml(row.levelsText || "-")}</small>
              <small>Contoh jawaban siswa: ${escapeHtml(row.samplesText)}</small>
            </div>
          </div>
        `).join("") : `<p class="muted">Soal tersulit akan muncul setelah siswa memiliki rincian jawaban salah.</p>`}
      </section>

      <section class="analytics-panel">
        <h3>Analisis Kesalahan per Jenis Soal</h3>
        ${categoryRows.length ? categoryRows.map(row => `
          <div class="analysis-row">
            <div>
              <b>${escapeHtml(row.name)}</b>
              <small>${row.wrong} salah dari ${row.total} soal · akurasi ${row.accuracy}%</small>
            </div>
            ${renderProgressBar(row.accuracy, row.name)}
          </div>
        `).join("") : `<p class="muted">Data jenis kesalahan akan muncul setelah siswa menyelesaikan permainan.</p>`}
      </section>

      <section class="analytics-panel">
        <h3>Level yang Perlu Diperkuat</h3>
        ${levelRows.length ? levelRows.map(row => `
          <div class="analysis-row">
            <div>
              <b>${escapeHtml(row.name)}</b>
              <small>Rata-rata ${row.avg} · ketuntasan ${row.completion}% · ${row.wrong} salah · ${row.students} siswa</small>
            </div>
            ${renderProgressBar(row.avg, row.name)}
          </div>
        `).join("") : `<p class="muted">Belum ada data level.</p>`}
      </section>

      <section class="analytics-panel">
        <h3>Mode Permainan Terpakai</h3>
        ${modeRows.length ? modeRows.map(row => `
          <div class="analysis-row">
            <div>
              <b>${escapeHtml(row.name)}</b>
              <small>${row.total} data · rata-rata ${row.avg} · ketuntasan ${row.completion}%</small>
            </div>
            ${renderProgressBar(row.avg, row.name)}
          </div>
        `).join("") : `<p class="muted">Belum ada data mode.</p>`}
      </section>
    </div>
  `;
}

function getAnalyticsReportMatrixV30(rows = getFilteredScores()) {
  const data = getTeacherAnalytics(rows);
  const { classRows, studentRows, remedialRows, hardestRows, categoryRows, levelRows, modeRows } = getTeacherInsightRows(data);
  const lines = [];
  lines.push(["Arabiyyah Adventure V30 - Laporan Analitik Guru"]);
  lines.push(["Total Data", data.total, "Siswa Terpantau", data.uniqueStudents, "Rata-rata", data.avg, "Ketuntasan", `${percentSafe(data.completed, data.total)}%`]);
  lines.push([]);
  lines.push(["REKAP KELAS"]);
  lines.push(["Kelas", "Siswa", "Data", "Rata-rata", "Ketuntasan", "Remedial", "Bintang"]);
  classRows.forEach(row => lines.push([row.name, row.students, row.total, row.avg, `${row.completion}%`, row.remedial, row.stars]));
  lines.push([]);
  lines.push(["PROGRES SISWA PRIORITAS"]);
  lines.push(["Siswa", "Rata-rata", "Level Tuntas", "Total Level", "Remedial", "Level Terakhir", "Status Terakhir", "Fokus Lemah"]);
  studentRows.forEach(row => lines.push([row.name, row.avg, row.completedLevels, row.totalLevels, row.remedialCount, row.latestLevel, row.latestStatus, row.weakCategory]));
  lines.push([]);
  lines.push(["SISWA REMEDIAL"]);
  lines.push(["Siswa", "Jumlah Catatan", "Nilai Terendah", "Level Terakhir", "Status Terakhir", "Fokus Lemah"]);
  remedialRows.forEach(row => lines.push([row.name, row.count, row.lowest, row.latestLevel, row.latestStatus, row.weakCategory]));
  lines.push([]);
  lines.push(["SOAL PALING SERING SALAH"]);
  lines.push(["Kategori", "Jumlah Salah", "Jumlah Siswa", "Pertanyaan", "Jawaban Benar", "Level", "Contoh Jawaban Siswa"]);
  hardestRows.forEach(row => lines.push([row.category, row.wrong, row.studentsCount, row.prompt, row.answer, row.levelsText, row.samplesText]));
  lines.push([]);
  lines.push(["KESALAHAN PER JENIS SOAL"]);
  lines.push(["Jenis", "Total", "Benar", "Salah", "Akurasi"]);
  categoryRows.forEach(row => lines.push([row.name, row.total, row.correct, row.wrong, `${row.accuracy}%`]));
  lines.push([]);
  lines.push(["LEVEL PERLU DIPERKUAT"]);
  lines.push(["Level", "Data", "Rata-rata", "Ketuntasan", "Salah", "Siswa"]);
  levelRows.forEach(row => lines.push([row.name, row.total, row.avg, `${row.completion}%`, row.wrong, row.students]));
  lines.push([]);
  lines.push(["MODE PERMAINAN"]);
  lines.push(["Mode", "Data", "Rata-rata", "Ketuntasan"]);
  modeRows.forEach(row => lines.push([row.name, row.total, row.avg, `${row.completion}%`]));
  return lines;
}

function downloadAnalyticsReportV30() {
  if (!requireTeacherAuth()) return;
  const rows = getFilteredScores();
  if (!rows.length) {
    toast("Tidak ada data analitik untuk diunduh.");
    return;
  }
  const csv = getAnalyticsReportMatrixV30(rows)
    .map(line => line.map(cell => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(";"))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `analitik-guru-arabiyyah-adventure-v30-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function getAvailableLevelOptions() {
  return LEVELS.map(level => `<option value="${level.id}">${level.id} · Kelas ${level.classLevel} · ${escapeHtml(level.titleId)}</option>`).join("");
}

function getWrongDetailsHtml(row) {
  const details = row.wrongDetails || [];
  if (!details.length) return `<span class="muted">Belum ada rincian salah.</span>`;
  return details.slice(0, 3).map(item => `
    <div class="wrong-chip">
      <b>${escapeHtml(item.category)}</b>
      <span>${escapeHtml(item.prompt)}</span>
      <small>Jawaban benar: ${escapeHtml(item.answer)}</small>
    </div>
  `).join("");
}



function getCloudStatus() {
  if (!window.KAFirebase) {
    return { ready: false, message: "Google Sheets sync script belum termuat.", role: "offline", teacherCloudReady: false };
  }
  return window.KAFirebase.status();
}

function isAutoCloudSyncEnabled() {
  const sheetsConfig = window.KALIMAH_SHEETS_CONFIG || {};
  const legacyConfig = window.KALIMAH_FIREBASE_CONFIG || {};
  const enabled = sheetsConfig.enabled || legacyConfig.enabled;
  const autoSync = sheetsConfig.autoSync !== false && legacyConfig.autoSync !== false;
  return !!(enabled && autoSync && window.KAFirebase && window.KAFirebase.isReady());
}

function mergeByIdV22(local, remote) {
  const map = new Map();
  [...(local || []), ...(remote || [])].forEach(item => {
    if (!item) return;
    const key = item.id || `${item.name || "item"}-${item.classLevel || ""}-${item.absent || ""}-${item.isoDate || item.createdAt || ""}`;
    map.set(String(key), { ...map.get(String(key)), ...item });
  });
  return [...map.values()];
}

async function autoDownloadCloudOnStart() {
  if (!isAutoCloudSyncEnabled()) return;
  if (sessionStorage.getItem("arabiyyahCloudLoadedV30") === "yes") return;
  try {
    const payload = window.KAFirebase.downloadForStudent
      ? await window.KAFirebase.downloadForStudent()
      : { customQuestions: [], schoolName: "" };
    if (payload.customQuestions && payload.customQuestions.length) {
      saveCustomQuestionBank(mergeByIdV22(getCustomQuestionBank(), payload.customQuestions || []));
      toast("Bank Soal Guru dari Google Sheets berhasil dimuat.");
    }
    if (payload.schoolName) localStorage.setItem(SCHOOL_KEY, payload.schoolName);
    sessionStorage.setItem("arabiyyahCloudLoadedV30", "yes");
  } catch (error) {
    console.warn("Auto download Google Sheets gagal:", error);
  }
}

function autoUploadStudentV16(student) {
  if (isAutoCloudSyncEnabled()) window.KAFirebase.upsertStudent(sanitizeStudentRecord(student)).catch(error => console.warn("Upload siswa gagal:", error));
}

function autoUploadScoreV16(score) {
  if (isAutoCloudSyncEnabled()) window.KAFirebase.upsertScore(score).catch(error => console.warn("Upload nilai gagal:", error));
}

function autoUploadCustomQuestionV22(question) {
  if (isAutoCloudSyncEnabled()) window.KAFirebase.upsertCustomQuestion(question).catch(error => console.warn("Upload soal gagal:", error));
}

function autoUploadSchoolNameV16(name) {
  if (isAutoCloudSyncEnabled()) window.KAFirebase.uploadSchoolName(name).catch(error => console.warn("Upload sekolah gagal:", error));
}

window.addEventListener("kalimah-firebase-ready", () => {
  autoDownloadCloudOnStart();
});

window.addEventListener("kalimah-firebase-role", () => {
  if (isTeacherAuthenticated()) renderFirebaseSetupPanel();
});

function cloudStatusHtml() {
  const status = getCloudStatus();
  const roleText = status.ready ? "Sinkronisasi aktif" : "Offline";
  const queueText = Number(status.queued || 0) > 0 ? ` · Antrean lokal: ${status.queued}` : "";
  return `
    <div class="cloud-status ${status.ready ? "ready" : "offline"}">
      <b>${status.ready ? "☁️ Google Sheets Aktif" : "☁️ Google Sheets Belum Aktif"}</b>
      <span>${escapeHtml(status.message || "")}</span>
      <small><b>Status:</b> ${escapeHtml(roleText)}${queueText}${status.lastSyncAt ? ` · Sinkron terakhir: ${escapeHtml(status.lastSyncAt)}` : ""}</small>
    </div>
  `;
}

async function claimTeacherCloudDevice() {
  if (!requireTeacherAuth()) return;
  if (!window.KAFirebase || !window.KAFirebase.isReady()) {
    toast(getCloudStatus().message || "Google Sheets belum aktif.");
    return;
  }
  toast("Mode Google Sheets tidak memerlukan registrasi perangkat guru.");
  renderFirebaseSetupPanel();
}

async function refreshTeacherCloudRole() {
  if (!window.KAFirebase || !window.KAFirebase.isReady()) {
    toast(getCloudStatus().message || "Google Sheets belum aktif.");
    return;
  }
  try {
    await window.KAFirebase.refreshCloudRole();
    const status = getCloudStatus();
    toast(`Status Google Sheets diperbarui${status.queued ? `. Antrean tersisa: ${status.queued}` : "."}`);
    renderFirebaseSetupPanel();
  } catch (error) {
    toast(`Gagal memperbarui status: ${error.message}`);
  }
}

async function uploadLocalDataToCloud() {
  if (!window.KAFirebase || !window.KAFirebase.isReady()) {
    toast(getCloudStatus().message || "Google Sheets belum aktif.");
    return;
  }
  try {
    const result = await window.KAFirebase.uploadAll({
      students: getStudents().map(sanitizeStudentRecord),
      scores: getScores(),
      customQuestions: getCustomQuestionBank(),
      schoolName: getSchoolName()
    });
    const queueInfo = result.queuedLeft ? ` Antrean tersisa: ${result.queuedLeft}.` : "";
    toast(`Upload berhasil: ${result.students} siswa, ${result.scores} nilai, ${result.customQuestions} soal.${queueInfo}`);
    renderTeacherPanel();
  } catch (error) {
    toast(`Upload gagal: ${error.message}`);
  }
}

async function downloadCloudDataToLocal() {
  if (!requireTeacherAuth()) return;
  toast("Download balik dari Google Sheets tidak diaktifkan. Lihat data langsung di file Google Sheets.");
}

function openConfiguredSheet() {
  const url = window.KALIMAH_SHEETS_CONFIG && window.KALIMAH_SHEETS_CONFIG.sheetUrl;
  if (!url) {
    toast("Isi sheetUrl di sheets-config.js jika ingin membuka Google Sheets dari tombol ini.");
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

function renderFirebaseSetupPanel() {
  if (!requireTeacherAuth()) return;
  clearInterval(timerId);
  const status = getCloudStatus();
  const ready = !!status.ready;
  app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <div class="user-pill">☁️ Sinkronisasi Google Sheets V30</div>
        <div class="row-actions">
          <button class="secondary-btn" onclick="renderTeacherPanel()">Kembali ke Dashboard Guru</button>
        </div>
      </div>
      <section class="panel">
        <span class="brand-kicker">☁️ GitHub Pages + Google Sheets V30</span>
        <h2>Sinkronisasi Nilai ke Google Sheets</h2>
        <p class="lead">Sistem ini memakai GitHub Pages untuk link game dan Google Sheets sebagai tempat rekap nilai. Siswa cukup membuka link game, mengisi data, bermain, lalu nilai dikirim ke spreadsheet melalui Google Apps Script.</p>
        ${cloudStatusHtml()}

        <div class="firebase-grid">
          <div class="firebase-card">
            <h3>1. Cek Status Koneksi</h3>
            <p>Gunakan tombol ini setelah mengubah <code>sheets-config.js</code> atau setelah koneksi internet kembali aktif.</p>
            <button class="primary-btn" onclick="refreshTeacherCloudRole()">Cek Google Sheets</button>
            <button class="secondary-btn" onclick="claimTeacherCloudDevice()">Info Mode Guru</button>
          </div>
          <div class="firebase-card">
            <h3>2. Upload Data Lokal</h3>
            <p>Mengirim akun siswa, nilai yang tersimpan di browser guru, nama sekolah, dan bank soal guru ke Google Sheets.</p>
            <button class="primary-btn" ${ready ? "" : "disabled"} onclick="uploadLocalDataToCloud()">Upload ke Google Sheets</button>
          </div>
          <div class="firebase-card">
            <h3>3. Buka Spreadsheet</h3>
            <p>Data nilai siswa dapat dilihat langsung di Google Sheets. Isi <code>sheetUrl</code> di <code>sheets-config.js</code> agar tombol ini aktif.</p>
            <button class="secondary-btn" onclick="openConfiguredSheet()">Buka Google Sheets</button>
          </div>
          <div class="firebase-card">
            <h3>Status Konfigurasi</h3>
            <p>${escapeHtml(status.message)}</p>
            <p><b>School ID:</b> ${escapeHtml(status.schoolId || "-")}</p>
            <p><b>Antrean Lokal:</b> ${Number(status.queued || 0)} data</p>
          </div>
        </div>

        <div class="setup-steps">
          <h3>Prosedur Aktivasi GitHub Pages + Google Sheets</h3>
          <ol>
            <li>Buat Google Sheets baru untuk rekap nilai.</li>
            <li>Buka <b>Extensions</b> lalu pilih <b>Apps Script</b>.</li>
            <li>Tempel seluruh isi file <code>APPS_SCRIPT_CODE.gs</code>.</li>
            <li>Klik <b>Deploy</b>, pilih <b>New deployment</b>, lalu pilih tipe <b>Web app</b>.</li>
            <li>Atur <b>Execute as</b> menjadi <b>Me</b> dan <b>Who has access</b> menjadi <b>Anyone</b>.</li>
            <li>Salin <b>Web app URL</b>.</li>
            <li>Buka file <code>sheets-config.js</code>.</li>
            <li>Ubah <code>enabled: false</code> menjadi <code>enabled: true</code>.</li>
            <li>Tempel Web app URL ke bagian <code>webAppUrl</code>.</li>
            <li>Upload semua file game ke repository GitHub, lalu aktifkan GitHub Pages.</li>
            <li>Bagikan link GitHub Pages kepada siswa.</li>
          </ol>
        </div>
      </section>
    </div>
  `;
}

function renderTeacherPanel() {
  if (!requireTeacherAuth()) return;
  clearInterval(timerId);
  app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <div class="user-pill">📊 Dashboard Guru V30</div>
        <div class="row-actions">
          <button class="secondary-btn" onclick="renderDashboardOrAuth()">Kembali</button>
          <button class="secondary-btn" onclick="renderTeacherPasswordPanel()">Ganti Password</button>
          <button class="secondary-btn" onclick="teacherLogout()">Logout Guru</button>
          <button class="danger-btn" onclick="clearScoreData()">Hapus Semua Nilai</button>
        </div>
      </div>
      <section class="panel">
        <span class="brand-kicker">📈 Rekap Kelas, Progres Level, Remedial, dan Soal Tersulit V30</span>
        <h2>Dashboard Analitik Perkembangan Siswa</h2>
        <p class="lead">V30 memperkuat analitik guru dengan rekap kelas, progres level per siswa, daftar siswa yang perlu remedial, soal yang paling sering salah, serta tombol Download Analitik. Materi bawaan, level, dan Bank Soal Guru tetap aman.</p>
        ${isTeacherUsingInitialPassword() ? `<div class="notice-card warning"><b>Keamanan:</b> password guru masih memakai pengaturan awal. Gunakan tombol Ganti Password sebelum game dibagikan kepada siswa.</div>` : ``}
        ${studentSecurityStatusHtmlV23()}
        ${cloudStatusHtml()}
        <div class="notice-card"><b>Review Materi V26:</b> integritas soal bawaan sudah dicek. Jawaban benar tetap berada dalam opsi, token susun kalimat sesuai kalimat Arab, dan istilah zharaf tempat/waktu sudah dirapikan menjadi zharaf makān dan zharaf zamān.</div>
        <div class="table-tools">
          <input id="schoolSettingInput" value="${escapeHtml(getSchoolName())}" placeholder="Nama sekolah untuk sertifikat">
          <button class="secondary-btn" onclick="saveSchoolSetting()">Simpan Nama Sekolah</button>
          <select id="filterClass" onchange="drawScoreTable()">
            <option value="all">Semua kelas</option>
            <option value="10">Kelas 10</option>
            <option value="11">Kelas 11</option>
            <option value="12">Kelas 12</option>
            <option value="Bonus">Bonus</option>
          </select>
          <select id="filterLevel" onchange="drawScoreTable()">
            <option value="all">Semua level</option>
            ${getAvailableLevelOptions()}
          </select>
          <input id="filterName" oninput="drawScoreTable()" placeholder="Cari nama siswa">
          <select id="filterStatus" onchange="drawScoreTable()">
            <option value="all">Semua status</option>
            <option value="Menang">Menang</option>
            <option value="Belum Tuntas">Belum Tuntas</option>
            <option value="Lulus Ujian">Lulus Ujian</option>
            <option value="Perlu Remedial">Perlu Remedial</option>
            <option value="Remedial Selesai">Remedial Selesai</option>
            <option value="Remedial Ulang">Remedial Ulang</option>
          </select>
          <select id="filterMode" onchange="drawScoreTable()">
            <option value="all">Semua mode</option>
            <option value="battle">Battle</option>
            <option value="exam">Ujian</option>
            <option value="remedial">Remedial</option>
          </select>
          <select id="filterPredicate" onchange="drawScoreTable()">
            <option value="all">Semua predikat</option>
            <option value="Mumtaz">Mumtaz</option>
            <option value="Jayyid Jiddan">Jayyid Jiddan</option>
            <option value="Jayyid">Jayyid</option>
            <option value="Maqbul">Maqbul</option>
            <option value="Perlu Latihan">Perlu Latihan</option>
          </select>
          <button class="primary-btn" onclick="exportCSV()">Simpan CSV</button>
          <button class="secondary-btn" onclick="copySpreadsheetData()">Salin ke Spreadsheet</button>
          <button class="secondary-btn" onclick="downloadSpreadsheetXls()">Download XLS</button>
          <button class="secondary-btn" onclick="renderQuestionBuilderPanel()">Kelola Bank Soal</button>
          <button class="secondary-btn" onclick="renderFirebaseSetupPanel()">Google Sheets Sync</button>
          <button class="secondary-btn" onclick="window.print()">Cetak Laporan</button>
        </div>
        <div id="scoreTableArea"></div>
      </section>
    </div>
  `;
  drawScoreTable();
}


function getCustomQuestionBankSortedV22() {
  return getCustomQuestionBank().sort((a, b) => {
    const levelCompare = String(a.levelId).localeCompare(String(b.levelId), undefined, { numeric: true });
    if (levelCompare !== 0) return levelCompare;
    return String(a.category || "").localeCompare(String(b.category || ""));
  });
}

function getCustomQuestionCategoryListV22(items) {
  return [...new Set((items || []).map(item => String(item.category || "Soal Guru").trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
}

function renderCustomQuestionSummaryV22(items) {
  const rows = items || [];
  const total = rows.length;
  const choice = rows.filter(item => item.type !== "build").length;
  const build = rows.filter(item => item.type === "build").length;
  const usedLevels = new Set(rows.map(item => String(item.levelId || "")));
  const levelBadges = LEVELS.map(level => {
    const count = rows.filter(item => String(item.levelId) === String(level.id)).length;
    if (!count) return "";
    return `<span class="level-count-chip">Level ${escapeHtml(level.id)} · ${escapeHtml(level.titleId)} <b>${count}</b></span>`;
  }).filter(Boolean).join("");
  return `
    <div class="custom-summary-grid">
      <div class="custom-summary-card"><span>Total Soal Guru</span><b>${total}</b><small>soal tambahan aktif</small></div>
      <div class="custom-summary-card"><span>Pilihan Ganda</span><b>${choice}</b><small>soal tipe pilihan</small></div>
      <div class="custom-summary-card"><span>Susun Kata/Kalimat</span><b>${build}</b><small>soal tipe susun</small></div>
      <div class="custom-summary-card"><span>Level Terisi</span><b>${usedLevels.size}</b><small>dari ${LEVELS.length} level</small></div>
    </div>
    <div class="level-count-strip">
      ${levelBadges || `<span class="muted">Belum ada distribusi soal per level karena Bank Soal Guru masih kosong.</span>`}
    </div>
  `;
}

function renderCustomQuestionFiltersV22(items) {
  const categories = getCustomQuestionCategoryListV22(items);
  return `
    <div class="custom-filter-panel">
      <div class="field">
        <label>Filter level</label>
        <select id="customFilterLevel" onchange="refreshCustomQuestionListV22()">
          <option value="all">Semua level</option>
          ${LEVELS.map(level => `<option value="${escapeHtml(level.id)}">Level ${escapeHtml(level.id)} · ${escapeHtml(level.titleId)}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label>Filter jenis</label>
        <select id="customFilterType" onchange="refreshCustomQuestionListV22()">
          <option value="all">Semua jenis</option>
          <option value="choice">Pilihan Ganda</option>
          <option value="build">Susun Kata/Kalimat</option>
        </select>
      </div>
      <div class="field">
        <label>Filter kategori</label>
        <select id="customFilterCategory" onchange="refreshCustomQuestionListV22()">
          <option value="all">Semua kategori</option>
          ${categories.map(category => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label>Cari soal</label>
        <input id="customFilterKeyword" oninput="refreshCustomQuestionListV22()" placeholder="Cari pertanyaan, jawaban, atau teks Arab">
      </div>
      <div class="field custom-filter-action">
        <label>&nbsp;</label>
        <button class="secondary-btn" type="button" onclick="clearCustomQuestionFiltersV22()">Reset Filter</button>
      </div>
    </div>
  `;
}

function getFilteredCustomQuestionsV22(items) {
  const levelValue = document.getElementById("customFilterLevel")?.value || "all";
  const typeValue = document.getElementById("customFilterType")?.value || "all";
  const categoryValue = document.getElementById("customFilterCategory")?.value || "all";
  const keyword = (document.getElementById("customFilterKeyword")?.value || "").trim().toLowerCase();
  return (items || []).filter(item => {
    const levelOk = levelValue === "all" || String(item.levelId) === String(levelValue);
    const typeOk = typeValue === "all" || String(item.type || "choice") === typeValue;
    const categoryOk = categoryValue === "all" || String(item.category || "Soal Guru") === categoryValue;
    const haystack = [item.prompt, item.arabic, item.answer, item.category, item.note].map(value => String(value || "").toLowerCase()).join(" ");
    const keywordOk = !keyword || haystack.includes(keyword);
    return levelOk && typeOk && categoryOk && keywordOk;
  });
}

function refreshCustomQuestionListV22() {
  if (!requireTeacherAuth()) return;
  const items = getCustomQuestionBankSortedV22();
  const filtered = getFilteredCustomQuestionsV22(items);
  const list = document.getElementById("customQuestionListArea");
  const count = document.getElementById("customQuestionFilteredCount");
  const summary = document.getElementById("customQuestionFilterSummary");
  if (count) count.textContent = `${filtered.length} dari ${items.length} soal`;
  if (summary) {
    const levelValue = document.getElementById("customFilterLevel")?.value || "all";
    const typeValue = document.getElementById("customFilterType")?.value || "all";
    const categoryValue = document.getElementById("customFilterCategory")?.value || "all";
    const keyword = (document.getElementById("customFilterKeyword")?.value || "").trim();
    const active = [];
    if (levelValue !== "all") active.push(`Level ${levelValue}`);
    if (typeValue !== "all") active.push(typeValue === "build" ? "Susun Kata/Kalimat" : "Pilihan Ganda");
    if (categoryValue !== "all") active.push(categoryValue);
    if (keyword) active.push(`kata kunci “${keyword}”`);
    summary.textContent = active.length ? `Filter aktif: ${active.join(" · ")}` : "Menampilkan semua soal guru.";
  }
  if (!list) return;
  list.innerHTML = filtered.length
    ? filtered.map(item => renderCustomQuestionItem(item)).join("")
    : `<div class="empty-state">Tidak ada soal guru yang cocok dengan filter.</div>`;
}

function clearCustomQuestionFiltersV22() {
  if (!requireTeacherAuth()) return;
  setSelectValue("customFilterLevel", "all");
  setSelectValue("customFilterType", "all");
  setSelectValue("customFilterCategory", "all");
  const keyword = document.getElementById("customFilterKeyword");
  if (keyword) keyword.value = "";
  refreshCustomQuestionListV22();
}

function renderQuestionBuilderPanel() {
  if (!requireTeacherAuth()) return;
  clearInterval(timerId);
  const items = getCustomQuestionBankSortedV22();
  app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <div class="user-pill">🧩 Bank Soal Guru V30</div>
        <div class="row-actions">
          <button class="secondary-btn" onclick="renderTeacherPanel()">Kembali ke Dashboard Guru</button>
          <button class="danger-btn" onclick="clearCustomQuestions()">Hapus Semua Soal Guru</button>
        </div>
      </div>

      <section class="panel">
        <span class="brand-kicker">✍️ Guru Membuat Soal Sendiri</span>
        <h2>Kelola Bank Soal Tambahan</h2>
        <p class="lead">Soal yang dibuat guru akan masuk ke latihan, battle, mode ujian, dan remedial sesuai level yang dipilih. Panel ini tetap mempertahankan ringkasan jumlah soal, distribusi per level, filter level, filter jenis, filter kategori, pencarian cepat, backup, dan restore.</p>

        ${renderCustomQuestionSummaryV22(items)}

        <div class="question-builder-grid">
          <form class="builder-form" onsubmit="saveCustomQuestionFromForm(event)">
            <h3 id="customFormTitle">Form Soal Baru</h3>
            <input type="hidden" id="customEditId" value="">
            <div class="field">
              <label>Level tujuan</label>
              <select id="customLevelId">${getAvailableLevelOptions()}</select>
            </div>
            <div class="field">
              <label>Jenis soal</label>
              <select id="customType" onchange="updateCustomQuestionTypeHelp()">
                <option value="choice">Pilihan Ganda</option>
                <option value="build">Susun Kata/Kalimat</option>
              </select>
            </div>
            <div class="field">
              <label>Kategori</label>
              <select id="customCategory">
                <option value="Mufradat Buatan Guru">Mufradat</option>
                <option value="Qawaid Buatan Guru">Qawaid</option>
                <option value="Pemahaman Bacaan Buatan Guru">Pemahaman Bacaan</option>
                <option value="Dialog Buatan Guru">Dialog</option>
                <option value="Susun Kalimat Buatan Guru">Susun Kalimat</option>
                <option value="Soal Buatan Guru">Umum</option>
              </select>
            </div>
            <div class="field full">
              <label>Pertanyaan</label>
              <textarea id="customPrompt" rows="3" placeholder="Contoh: Pilih dhamir yang tepat untuk فَاطِمَةُ"></textarea>
            </div>
            <div class="field full">
              <label>Teks Arab opsional</label>
              <input id="customArabic" placeholder="Contoh: فَاطِمَةُ طَالِبَةٌ">
            </div>
            <div class="field">
              <label>Jawaban benar</label>
              <input id="customAnswer" placeholder="Contoh: هِيَ">
            </div>
            <div class="field custom-choice-field">
              <label>Opsi salah 1</label>
              <input id="customOptionA" placeholder="Contoh: هُوَ">
            </div>
            <div class="field custom-choice-field">
              <label>Opsi salah 2</label>
              <input id="customOptionB" placeholder="Contoh: هُمْ">
            </div>
            <div class="field custom-choice-field">
              <label>Opsi salah 3</label>
              <input id="customOptionC" placeholder="Contoh: نَحْنُ">
            </div>
            <div class="field full custom-build-field" style="display:none;">
              <label>Potongan susun, pisahkan dengan tanda |</label>
              <input id="customTokens" placeholder="Contoh: أَنَا|طَالِبٌ|فِي|الصَّفِّ|الْعَاشِرِ">
              <small class="muted">Jika dikosongkan, sistem mengambil potongan dari jawaban benar.</small>
            </div>
            <div class="field full">
              <label>Pembahasan singkat</label>
              <textarea id="customNote" rows="3" placeholder="Contoh: فَاطِمَةُ adalah perempuan tunggal, maka dhamirnya هِيَ."></textarea>
            </div>
            <div class="field full">
              <label>Audio pelafalan opsional</label>
              <input id="customSpeak" placeholder="Isi teks Arab yang ingin dibacakan, boleh kosong">
            </div>
            <div class="row-actions">
              <button class="primary-btn" id="customSubmitBtn" type="submit">Simpan Soal</button>
              <button class="secondary-btn" type="button" onclick="previewCustomQuestionFromForm()">Preview Soal</button>
              <button class="secondary-btn" type="button" onclick="resetCustomQuestionForm()">Kosongkan Form</button>
            </div>
            <div id="customTypeHelp" class="feedback">Pilihan ganda membutuhkan jawaban benar dan minimal dua opsi salah.</div>
            <div id="customPreviewBox" class="custom-preview-box empty">Preview soal akan muncul di sini sebelum disimpan.</div>
          </form>

          <div class="builder-side">
            <h3>Import/Export Bank Soal</h3>
            <div class="row-actions">
              <button class="secondary-btn" onclick="exportCustomQuestionsJson()">Tampilkan JSON</button>
              <button class="secondary-btn" onclick="downloadCustomQuestionsJson()">Download JSON</button>
              <button class="secondary-btn" onclick="downloadCustomQuestionsBackupV22()">Backup Bank Soal</button>
            </div>
            <textarea id="customImportArea" rows="8" placeholder="Tempel JSON bank soal di sini, atau pilih file JSON backup/import."></textarea>
            <input class="file-input" type="file" id="customBackupFile" accept="application/json,.json" onchange="loadCustomQuestionJsonFileV22(event)">
            <div class="row-actions">
              <button class="primary-btn" onclick="importCustomQuestionsJson()">Import Gabung</button>
              <button class="secondary-btn" onclick="restoreCustomQuestionsFromTextV22('replace')">Restore Ganti Semua</button>
              <button class="secondary-btn" onclick="document.getElementById('customImportArea').value=''; setCustomImportStatusV22('')">Bersihkan</button>
            </div>
            <div id="customImportStatus" class="feedback"></div>
            <div class="builder-hint">
              <b>Format V30</b>
              <p>V30 tetap menerima JSON berbentuk array soal, backup V19 sampai V30, atau objek yang memiliki customQuestions. Import Gabung akan menambahkan/memperbarui soal valid tanpa menghapus bank soal lama. Restore Ganti Semua hanya mengganti Bank Soal Guru setelah konfirmasi, bukan soal bawaan.</p>
            </div>
          </div>
        </div>

        <div class="builder-list-head">
          <div>
            <h3>Daftar Soal Guru</h3>
            <p id="customQuestionFilterSummary" class="muted">Menampilkan semua soal guru.</p>
          </div>
          <span class="badge" id="customQuestionFilteredCount">${items.length} soal</span>
        </div>
        ${renderCustomQuestionFiltersV22(items)}
        <div class="custom-question-list" id="customQuestionListArea">
          ${items.length ? items.map(item => renderCustomQuestionItem(item)).join("") : `<div class="empty-state">Belum ada soal buatan guru.</div>`}
        </div>
      </section>
    </div>
  `;
  refreshCustomQuestionListV22();
}

function renderCustomQuestionItem(item) {
  const level = LEVELS.find(level => String(level.id) === String(item.levelId));
  return `
    <div class="custom-question-card">
      <div>
        <div class="badge-row">
          <span class="badge">Level ${escapeHtml(item.levelId)}${level ? ` · ${escapeHtml(level.titleId)}` : ""}</span>
          <span class="badge">${escapeHtml(item.type === "build" ? "Susun" : "Pilihan Ganda")}</span>
          <span class="badge">${escapeHtml(item.category || "Soal Guru")}</span>
        </div>
        <h3>${escapeHtml(item.prompt)}</h3>
        ${item.arabic ? `<div class="arabic small">${escapeHtml(item.arabic)}</div>` : ""}
        <p><b>Jawaban:</b> ${escapeHtml(item.answer)}</p>
        <p class="muted">${escapeHtml(item.note || "Belum ada pembahasan.")}</p>
      </div>
      <div class="row-actions">
        <button class="small-btn" onclick="editCustomQuestion(${jsArg(item.id)})">Edit</button>
        <button class="small-btn" onclick="previewExistingCustomQuestion(${jsArg(item.id)})">Preview</button>
        <button class="small-btn" onclick="duplicateCustomQuestion(${jsArg(item.id)})">Duplikat</button>
        <button class="danger-btn small-btn" onclick="deleteCustomQuestion(${jsArg(item.id)})">Hapus</button>
      </div>
    </div>
  `;
}

function updateCustomQuestionTypeHelp() {
  const type = document.getElementById("customType")?.value || "choice";
  document.querySelectorAll(".custom-choice-field").forEach(item => item.style.display = type === "choice" ? "" : "none");
  document.querySelectorAll(".custom-build-field").forEach(item => item.style.display = type === "build" ? "" : "none");
  const help = document.getElementById("customTypeHelp");
  if (help) help.textContent = type === "choice"
    ? "Pilihan ganda membutuhkan jawaban benar dan minimal dua opsi salah."
    : "Jenis susun memakai jawaban benar sebagai susunan akhir. Potongan bisa ditulis dengan pemisah |.";
}

function resetCustomQuestionForm() {
  if (!requireTeacherAuth()) return;
  ["customPrompt", "customArabic", "customAnswer", "customOptionA", "customOptionB", "customOptionC", "customTokens", "customNote", "customSpeak"].forEach(id => {
    const element = document.getElementById(id);
    if (element) element.value = "";
  });
  const editId = document.getElementById("customEditId");
  if (editId) editId.value = "";
  updateCustomQuestionFormMode(false);
  clearCustomQuestionPreview();
}

function updateCustomQuestionFormMode(isEditing) {
  const title = document.getElementById("customFormTitle");
  const submit = document.getElementById("customSubmitBtn");
  if (title) title.textContent = isEditing ? "Edit Soal Guru" : "Form Soal Baru";
  if (submit) submit.textContent = isEditing ? "Update Soal" : "Simpan Soal";
}

function clearCustomQuestionPreview() {
  const box = document.getElementById("customPreviewBox");
  if (box) {
    box.className = "custom-preview-box empty";
    box.innerHTML = "Preview soal akan muncul di sini sebelum disimpan.";
  }
}

function getCustomQuestionDraftFromForm() {
  const type = document.getElementById("customType")?.value || "choice";
  const editId = (document.getElementById("customEditId")?.value || "").trim();
  const existing = editId ? getCustomQuestionBank().find(item => item.id === editId) : null;
  return {
    id: editId || makeCustomQuestionId(),
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    levelId: document.getElementById("customLevelId")?.value || "1",
    type,
    category: document.getElementById("customCategory")?.value || "Soal Buatan Guru",
    prompt: (document.getElementById("customPrompt")?.value || "").trim(),
    arabic: (document.getElementById("customArabic")?.value || "").trim(),
    answer: (document.getElementById("customAnswer")?.value || "").trim(),
    optionA: (document.getElementById("customOptionA")?.value || "").trim(),
    optionB: (document.getElementById("customOptionB")?.value || "").trim(),
    optionC: (document.getElementById("customOptionC")?.value || "").trim(),
    tokens: (document.getElementById("customTokens")?.value || "").trim(),
    note: (document.getElementById("customNote")?.value || "").trim(),
    speak: (document.getElementById("customSpeak")?.value || "").trim()
  };
}

function normalizeCustomQuestionDraft(item) {
  const copy = { ...item };
  if (copy.type === "choice") {
    const wrongOptions = uniqueNonEmpty([copy.optionA, copy.optionB, copy.optionC]).filter(option => option !== copy.answer);
    copy.optionA = wrongOptions[0] || "";
    copy.optionB = wrongOptions[1] || "";
    copy.optionC = wrongOptions[2] || "";
  }
  return copy;
}

function renderCustomQuestionPreview(item, targetId = "customPreviewBox") {
  const box = document.getElementById(targetId);
  if (!box) return;
  const normalized = normalizeCustomQuestion(item);
  const level = LEVELS.find(level => String(level.id) === String(item.levelId));
  const optionsHtml = normalized.type === "choice"
    ? `<div class="preview-options">${normalized.options.map(option => `<span class="preview-option ${option === normalized.answer ? "correct" : ""}">${escapeHtml(option)}</span>`).join("")}</div>`
    : `<div class="preview-options">${normalized.letters.map(token => `<span class="preview-option">${escapeHtml(token)}</span>`).join("")}</div>`;
  box.className = "custom-preview-box";
  box.innerHTML = `
    <div class="badge-row">
      <span class="badge">Preview</span>
      <span class="badge">Level ${escapeHtml(item.levelId)}${level ? ` · ${escapeHtml(level.titleId)}` : ""}</span>
      <span class="badge">${escapeHtml(normalized.type === "build" ? "Susun" : "Pilihan Ganda")}</span>
    </div>
    <h3>${escapeHtml(normalized.prompt)}</h3>
    ${normalized.arabic ? `<div class="arabic small">${escapeHtml(normalized.arabic)}</div>` : ""}
    ${optionsHtml}
    <p><b>Jawaban benar:</b> ${escapeHtml(item.answer)}</p>
    <p class="muted">${escapeHtml(item.note || normalized.note || "Belum ada pembahasan.")}</p>
  `;
}

function previewCustomQuestionFromForm() {
  if (!requireTeacherAuth()) return;
  const item = normalizeCustomQuestionDraft(getCustomQuestionDraftFromForm());
  const validationErrors = validateCustomQuestionItem(item);
  if (validationErrors.length) {
    toast(validationErrors[0]);
    return;
  }
  renderCustomQuestionPreview(item);
}

function saveCustomQuestionFromForm(event) {
  if (!requireTeacherAuth()) return;
  event.preventDefault();
  const editId = (document.getElementById("customEditId")?.value || "").trim();
  const item = normalizeCustomQuestionDraft(getCustomQuestionDraftFromForm());

  const validationErrors = validateCustomQuestionItem(item);
  if (validationErrors.length) {
    toast(validationErrors[0]);
    return;
  }

  const items = getCustomQuestionBank();
  const existingIndex = items.findIndex(row => row.id === editId);
  if (editId && existingIndex >= 0) {
    items[existingIndex] = item;
    toast("Soal guru berhasil diperbarui.");
  } else {
    items.push(item);
    toast("Soal guru berhasil disimpan.");
  }
  saveCustomQuestionBank(items);
  autoUploadCustomQuestionV22(item);
  renderQuestionBuilderPanel();
}

function setSelectValue(id, value) {
  const element = document.getElementById(id);
  if (element) element.value = value || "";
}

function editCustomQuestion(id) {
  if (!requireTeacherAuth()) return;
  const item = getCustomQuestionBank().find(row => row.id === id);
  if (!item) {
    toast("Soal tidak ditemukan.");
    return;
  }
  setSelectValue("customLevelId", String(item.levelId || "1"));
  setSelectValue("customType", item.type === "build" ? "build" : "choice");
  setSelectValue("customCategory", item.category || "Soal Buatan Guru");
  const values = {
    customEditId: item.id,
    customPrompt: item.prompt || "",
    customArabic: item.arabic || "",
    customAnswer: item.answer || "",
    customOptionA: item.optionA || "",
    customOptionB: item.optionB || "",
    customOptionC: item.optionC || "",
    customTokens: item.tokens || "",
    customNote: item.note || "",
    customSpeak: item.speak || ""
  };
  Object.entries(values).forEach(([fieldId, value]) => {
    const element = document.getElementById(fieldId);
    if (element) element.value = value;
  });
  updateCustomQuestionTypeHelp();
  updateCustomQuestionFormMode(true);
  renderCustomQuestionPreview(normalizeCustomQuestionDraft(item));
  document.querySelector(".builder-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  toast("Soal masuk mode edit. Ubah isinya, lalu klik Update Soal.");
}

function previewExistingCustomQuestion(id) {
  if (!requireTeacherAuth()) return;
  const item = getCustomQuestionBank().find(row => row.id === id);
  if (!item) {
    toast("Soal tidak ditemukan.");
    return;
  }
  renderCustomQuestionPreview(normalizeCustomQuestionDraft(item));
  document.getElementById("customPreviewBox")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function deleteCustomQuestion(id) {
  if (!requireTeacherAuth()) return;
  const ok = confirm("Hapus soal guru ini?");
  if (!ok) return;
  saveCustomQuestionBank(getCustomQuestionBank().filter(item => item.id !== id));
  renderQuestionBuilderPanel();
}

function duplicateCustomQuestion(id) {
  if (!requireTeacherAuth()) return;
  const item = getCustomQuestionBank().find(row => row.id === id);
  if (!item) return;
  const copy = { ...item, id: makeCustomQuestionId(), createdAt: new Date().toISOString(), prompt: `${item.prompt} (salinan)` };
  saveCustomQuestionBank([...getCustomQuestionBank(), copy]);
  toast("Soal berhasil diduplikasi.");
  renderQuestionBuilderPanel();
}

function clearCustomQuestions() {
  if (!requireTeacherAuth()) return;
  const ok = confirm("Hapus semua bank soal buatan guru?");
  if (!ok) return;
  saveCustomQuestionBank([]);
  renderQuestionBuilderPanel();
}

function exportCustomQuestionsJson() {
  if (!requireTeacherAuth()) return;
  const area = document.getElementById("customImportArea");
  if (area) {
    area.value = JSON.stringify(getCustomQuestionBank(), null, 2);
    area.select();
  }
  toast("JSON bank soal ditampilkan di kotak import/export.");
}

function downloadCustomQuestionsJson() {
  if (!requireTeacherAuth()) return;
  const json = JSON.stringify(getCustomQuestionBank(), null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bank-soal-guru-arabiyyah-adventure-v30-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function setCustomImportStatusV22(message, kind = "info") {
  const status = document.getElementById("customImportStatus");
  if (!status) return;
  status.className = `feedback ${kind}`;
  status.textContent = message || "";
}

function getCustomQuestionsFromPayloadV22(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.customQuestions)) return payload.customQuestions;
  if (Array.isArray(payload?.data?.customQuestions)) return payload.data.customQuestions;
  if (Array.isArray(payload?.bankSoalGuru)) return payload.bankSoalGuru;
  if (Array.isArray(payload?.questions)) return payload.questions;
  return null;
}

function normalizeImportedCustomQuestionV22(item, index = 0) {
  if (!item || typeof item !== "object") return null;
  const validLevelIds = new Set(LEVELS.map(level => String(level.id)));
  const answer = String(item.answer ?? item.correctAnswer ?? item.jawaban ?? "").trim();
  const importedOptions = Array.isArray(item.options) ? item.options : [];
  const wrongOptions = uniqueNonEmpty([
    item.optionA,
    item.optionB,
    item.optionC,
    item.wrongOptionA,
    item.wrongOptionB,
    item.wrongOptionC,
    ...importedOptions.filter(option => String(option || "").trim() !== answer)
  ]).filter(option => option !== answer);
  const rawTokens = item.tokens ?? item.letters ?? item.potongan;
  const normalizedItem = {
    id: String(item.id || item.customId || `CQ${Date.now()}${index}${Math.floor(Math.random() * 1000)}`),
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    levelId: validLevelIds.has(String(item.levelId)) ? String(item.levelId) : "1",
    type: item.type === "build" || item.type === "susun" ? "build" : "choice",
    category: String(item.category || item.title || item.kategori || "Soal Buatan Guru").trim(),
    prompt: String(item.prompt || item.question || item.pertanyaan || "").trim(),
    arabic: String(item.arabic || item.teksArab || "").trim(),
    answer,
    optionA: wrongOptions[0] || "",
    optionB: wrongOptions[1] || "",
    optionC: wrongOptions[2] || "",
    tokens: Array.isArray(rawTokens) ? rawTokens.map(token => String(token || "").trim()).filter(Boolean).join("|") : String(rawTokens || "").trim(),
    note: String(item.note || item.explanation || item.pembahasan || "").trim(),
    speak: String(item.speak || item.audio || item.tts || "").trim()
  };
  return normalizeCustomQuestionDraft(normalizedItem);
}

function parseCustomQuestionPayloadV22(text) {
  const parsed = JSON.parse(text);
  const rawQuestions = getCustomQuestionsFromPayloadV22(parsed);
  if (!Array.isArray(rawQuestions)) {
    return { ok: false, message: "Format JSON harus berupa array soal atau backup yang memiliki customQuestions.", questions: [], skipped: 0 };
  }
  const questions = [];
  let skipped = 0;
  rawQuestions.forEach((rawItem, index) => {
    const item = normalizeImportedCustomQuestionV22(rawItem, index);
    if (!item || validateCustomQuestionItem(item).length) {
      skipped += 1;
      return;
    }
    questions.push(item);
  });
  if (!questions.length) {
    return { ok: false, message: "Tidak ada soal valid yang bisa diproses.", questions: [], skipped };
  }
  return { ok: true, message: "OK", questions, skipped };
}

function mergeCustomQuestionsV22(existing, incoming) {
  const map = new Map();
  (existing || []).forEach(item => {
    if (!item?.id) return;
    map.set(String(item.id), item);
  });
  (incoming || []).forEach(item => {
    if (!item?.id) return;
    const key = String(item.id);
    map.set(key, { ...map.get(key), ...item, updatedAt: item.updatedAt || new Date().toISOString() });
  });
  return [...map.values()].sort((a, b) => String(a.levelId).localeCompare(String(b.levelId), undefined, { numeric: true }));
}

function createCustomQuestionsBackupPayloadV22() {
  return {
    app: "Arabiyyah Adventure",
    version: "V30",
    backupType: "teacher-custom-questions",
    exportedAt: new Date().toISOString(),
    total: getCustomQuestionBank().length,
    customQuestions: getCustomQuestionBank()
  };
}

function downloadJsonFileV22(filename, payload) {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadCustomQuestionsBackupV22() {
  if (!requireTeacherAuth()) return;
  const payload = createCustomQuestionsBackupPayloadV22();
  downloadJsonFileV22(`backup-bank-soal-guru-arabiyyah-adventure-v30-${Date.now()}.json`, payload);
  toast("Backup Bank Soal Guru berhasil diunduh.");
}

function loadCustomQuestionJsonFileV22(event) {
  if (!requireTeacherAuth()) return;
  const file = event.target?.files?.[0];
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".json")) {
    toast("File harus berformat JSON.");
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || "");
    const area = document.getElementById("customImportArea");
    if (area) area.value = text;
    try {
      const result = parseCustomQuestionPayloadV22(text);
      setCustomImportStatusV22(result.ok
        ? `File siap diproses: ${result.questions.length} soal valid, ${result.skipped} dilewati.`
        : result.message,
        result.ok ? "success" : "error"
      );
    } catch (error) {
      setCustomImportStatusV22("File JSON tidak valid.", "error");
    }
  };
  reader.readAsText(file, "utf-8");
}

function restoreCustomQuestionsFromTextV22(mode = "merge") {
  if (!requireTeacherAuth()) return;
  const text = document.getElementById("customImportArea")?.value || "";
  if (!text.trim()) {
    toast("Kotak import masih kosong.");
    return;
  }
  let result;
  try {
    result = parseCustomQuestionPayloadV22(text);
  } catch (error) {
    setCustomImportStatusV22("JSON tidak valid. Periksa kembali formatnya.", "error");
    toast("JSON tidak valid.");
    return;
  }
  if (!result.ok) {
    setCustomImportStatusV22(result.message, "error");
    toast(result.message);
    return;
  }
  let statusMessage = "";
  let statusKind = "success";
  if (mode === "replace") {
    const ok = confirm(`Restore akan mengganti semua Bank Soal Guru dengan ${result.questions.length} soal valid. Lanjutkan?`);
    if (!ok) return;
    saveCustomQuestionBank(result.questions);
    statusMessage = `Restore selesai: ${result.questions.length} soal dipasang, ${result.skipped} soal dilewati.`;
    toast("Restore Bank Soal Guru berhasil.");
  } else {
    const merged = mergeCustomQuestionsV22(getCustomQuestionBank(), result.questions);
    saveCustomQuestionBank(merged);
    statusMessage = `Import selesai: ${result.questions.length} soal valid digabung, ${result.skipped} soal dilewati. Total sekarang ${merged.length} soal.`;
    toast(`${result.questions.length} soal valid berhasil digabung.`);
  }
  renderQuestionBuilderPanel();
  setCustomImportStatusV22(statusMessage, statusKind);
}

function importCustomQuestionsJson() {
  if (!requireTeacherAuth()) return;
  restoreCustomQuestionsFromTextV22("merge");
}



function renderDashboardOrAuth() {
  if (currentUser) renderDashboard();
  else renderAuth();
}

function getFilteredScores() {
  const classValue = document.getElementById("filterClass")?.value || "all";
  const levelValue = document.getElementById("filterLevel")?.value || "all";
  const nameValue = (document.getElementById("filterName")?.value || "").toLowerCase();
  const statusValue = document.getElementById("filterStatus")?.value || "all";
  const modeValue = document.getElementById("filterMode")?.value || "all";
  const predicateValue = document.getElementById("filterPredicate")?.value || "all";
  return getScores().filter(item => {
    const byClass = classValue === "all" || item.classLevel === classValue;
    const byLevel = levelValue === "all" || String(item.levelId) === String(levelValue);
    const byName = !nameValue || String(item.name || "").toLowerCase().includes(nameValue);
    const byStatus = statusValue === "all" || item.status === statusValue;
    const byMode = modeValue === "all" || String(item.mode || "battle") === modeValue;
    const byPredicate = predicateValue === "all" || String(item.predicate || "").includes(predicateValue);
    return byClass && byLevel && byName && byStatus && byMode && byPredicate;
  }).sort((a, b) => new Date(b.isoDate) - new Date(a.isoDate));
}

function drawScoreTable() {
  const area = document.getElementById("scoreTableArea");
  if (!area) return;
  const rows = getFilteredScores();
  if (!rows.length) {
    area.innerHTML = `<div class="empty-state">Belum ada data nilai sesuai filter.</div>`;
    return;
  }
  const average = Math.round(rows.reduce((sum, row) => sum + Number(row.percent || 0), 0) / rows.length);
  const completed = rows.filter(row => row.status === "Menang").length;
  area.innerHTML = `
    ${renderTeacherAnalytics(rows)}
    <div class="badge-row" style="margin: 18px 0 12px;">
      <span class="badge">Jumlah data: ${rows.length}</span>
      <span class="badge">Rata-rata nilai: ${average}</span>
      <span class="badge">Tuntas: ${completed}</span>
      <span class="badge">Belum tuntas: ${rows.length - completed}</span>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Nama</th>
            <th>Kelas</th>
            <th>Absen</th>
            <th>Level</th>
            <th>Mode</th>
            <th>Qawaid</th>
            <th>Skor</th>
            <th>Nilai</th>
            <th>Akurasi</th>
            <th>Bintang</th>
            <th>Predikat</th>
            <th>Lemah di</th>
            <th>Rincian Salah</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>
              <td>${escapeHtml(row.date)}</td>
              <td><b>${escapeHtml(row.name)}</b><br><small>${escapeHtml(row.school || "")} · ${escapeHtml(row.major || "")}</small></td>
              <td>${escapeHtml(row.classLevel)}</td>
              <td>${escapeHtml(row.absent)}</td>
              <td>${escapeHtml(row.levelId)} · ${escapeHtml(row.levelTitle)}</td>
              <td>${escapeHtml(row.modeLabel || "Battle")}</td>
              <td>${escapeHtml(row.qawaid)}</td>
              <td>${row.score}/${row.maxScore}</td>
              <td><b>${row.percent}</b>${renderProgressBar(row.percent, "nilai")}</td>
              <td>${row.accuracy}%</td>
              <td>${starHtml(row.stars ?? getStarsFromPercent(row.percent))}</td>
              <td>${escapeHtml(row.predicate)}</td>
              <td>${escapeHtml(row.weakCategory || "-")}</td>
              <td>${getWrongDetailsHtml(row)}</td>
              <td>${escapeHtml(row.status)}</td>
              <td><button class="small-btn" onclick="printCertificateById(${jsArg(row.id)})">Sertifikat</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function printCertificateById(id) {
  if (!requireTeacherAuth()) return;
  const result = getScores().find(item => item.id === id);
  if (!result) {
    toast("Data sertifikat tidak ditemukan.");
    return;
  }
  renderCertificate(result);
}

function exportCSV() {
  if (!requireTeacherAuth()) return;
  const rows = getFilteredScores();
  if (!rows.length) {
    toast("Tidak ada data untuk diekspor.");
    return;
  }
  const csv = getSpreadsheetMatrix(rows)
    .map(line => line.map(cell => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(";"))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rekap-arabiyyah-adventure-v30-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function saveSchoolSetting() {
  if (!requireTeacherAuth()) return;
  const value = document.getElementById("schoolSettingInput")?.value.trim();
  setSchoolName(value || APP_CONFIG.schoolDefault);
  autoUploadSchoolNameV16(value || APP_CONFIG.schoolDefault);
  toast("Nama sekolah untuk sertifikat berhasil disimpan.");
}

function getSpreadsheetMatrix(rows = getFilteredScores()) {
  const headers = ["Tanggal", "Nama", "Kelas", "Absen", "Sekolah", "Jurusan", "Level", "Mode", "Qawaid", "Skor", "Nilai", "Akurasi", "Bintang", "Predikat", "Status", "Kategori Lemah", "Fokus Remedial", "Rincian Salah", "Durasi Detik"];
  const body = rows.map(row => [
    row.date,
    row.name,
    row.classLevel,
    row.absent,
    row.school || getSchoolName(),
    row.major,
    `${row.levelId} - ${row.levelTitle}`,
    row.modeLabel || "Battle",
    row.qawaid,
    `${row.score}/${row.maxScore}`,
    row.percent,
    `${row.accuracy}%`,
    row.stars ?? getStarsFromPercent(row.percent),
    row.predicate,
    row.status,
    row.weakCategory || "-",
    row.remedialFocus || "-",
    (row.wrongDetails || []).map(item => `${item.category}: ${item.prompt} | benar: ${item.answer}`).join(" ; "),
    row.duration
  ]);
  return [headers, ...body];
}

function copySpreadsheetData() {
  if (!requireTeacherAuth()) return;
  const rows = getFilteredScores();
  if (!rows.length) {
    toast("Tidak ada data untuk disalin.");
    return;
  }
  const tsv = getSpreadsheetMatrix(rows).map(line => line.join("\t")).join("\n");
  if (navigator.clipboard) {
    navigator.clipboard.writeText(tsv).then(() => toast("Data sudah disalin. Tempel ke Excel atau Google Sheets."));
  } else {
    const area = document.createElement("textarea");
    area.value = tsv;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    toast("Data sudah disalin. Tempel ke Excel atau Google Sheets.");
  }
}

function downloadSpreadsheetXls() {
  if (!requireTeacherAuth()) return;
  const rows = getFilteredScores();
  if (!rows.length) {
    toast("Tidak ada data untuk diunduh.");
    return;
  }
  const tableRows = getSpreadsheetMatrix(rows)
    .map(line => `<tr>${line.map(cell => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
    .join("");
  const html = `<html><head><meta charset="utf-8"></head><body><table>${tableRows}</table></body></html>`;
  const blob = new Blob([html], { type: "application/vnd.ms-excel" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `spreadsheet-rekap-arabiyyah-adventure-v30-${Date.now()}.xls`;
  a.click();
  URL.revokeObjectURL(url);
}

function clearScoreData() {
  if (!requireTeacherAuth()) return;
  const ok = confirm("Hapus semua data nilai siswa? Akun siswa tidak ikut terhapus.");
  if (!ok) return;
  saveScores([]);
  drawScoreTable();
  toast("Semua data nilai berhasil dihapus.");
}

renderAuth();
