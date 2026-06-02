(function () {
  const state = {
    ready: false,
    authReady: false,
    message: "Google Sheets belum dikonfigurasi.",
    schoolId: "arabiyyah-adventure",
    uid: "sheets-public-webapp",
    role: "teacher",
    teacherCloudReady: false,
    lastSyncAt: ""
  };

  function getConfig() {
    return window.KALIMAH_SHEETS_CONFIG || {};
  }

  function cleanId(value) {
    return String(value || "arabiyyah-adventure")
      .replace(/[^\w\-]+/g, "_")
      .slice(0, 120);
  }

  function configLooksReady(config) {
    if (!config || !config.enabled || !config.webAppUrl) return false;
    return !String(config.webAppUrl).includes("ISI_WEB_APP_URL");
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function refreshCompatibilityConfig() {
    const config = getConfig();
    window.KALIMAH_FIREBASE_CONFIG = {
      enabled: !!config.enabled,
      autoSync: config.autoSync !== false,
      schoolId: config.schoolId || "arabiyyah-adventure"
    };
  }

  function init() {
    refreshCompatibilityConfig();
    const config = getConfig();
    state.schoolId = cleanId(config.schoolId || "arabiyyah-adventure");

    if (!configLooksReady(config)) {
      state.ready = false;
      state.teacherCloudReady = false;
      state.message = "Google Sheets belum aktif. Edit sheets-config.js, isi webAppUrl, lalu set enabled: true.";
      window.dispatchEvent(new CustomEvent("kalimah-firebase-ready", { detail: status() }));
      return status();
    }

    state.ready = true;
    state.authReady = true;
    state.teacherCloudReady = true;
    state.role = "sheets";
    state.message = `Google Sheets aktif untuk ${state.schoolId}. Data nilai akan dikirim ke spreadsheet.`;
    window.dispatchEvent(new CustomEvent("kalimah-firebase-ready", { detail: status() }));
    window.dispatchEvent(new CustomEvent("kalimah-firebase-role", { detail: status() }));
    return status();
  }

  function logDebug(...args) {
    if (getConfig().debug) console.log("[Sheets Sync]", ...args);
  }

  function getQueue() {
    try {
      return JSON.parse(localStorage.getItem("arabiyyahSheetsQueueV30") || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveQueue(queue) {
    localStorage.setItem("arabiyyahSheetsQueueV30", JSON.stringify(queue.slice(-500)));
  }

  function queuePayload(payload) {
    const queue = getQueue();
    queue.push({ ...payload, queuedAt: nowIso() });
    saveQueue(queue);
  }

  async function postToSheet(payload, options = {}) {
    const config = getConfig();
    if (!state.ready || !configLooksReady(config)) {
      if (options.queue !== false) queuePayload(payload);
      return { ok: false, queued: true, message: state.message };
    }

    const enrichedPayload = {
      app: "Arabiyyah Adventure V30",
      schemaVersion: "sheets-v1",
      schoolId: state.schoolId,
      clientTime: nowIso(),
      ...payload
    };

    try {
      await fetch(config.webAppUrl, {
        method: "POST",
        mode: "no-cors",
        cache: "no-store",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(enrichedPayload)
      });
      state.lastSyncAt = nowIso();
      logDebug("sent", enrichedPayload.type || "unknown", enrichedPayload);
      return { ok: true, opaque: true };
    } catch (error) {
      console.warn("Upload ke Google Sheets gagal:", error);
      if (options.queue !== false) queuePayload(payload);
      return { ok: false, queued: true, message: error.message };
    }
  }

  async function flushQueue() {
    const queue = getQueue();
    if (!queue.length) return { sent: 0, left: 0 };
    const sentItems = [];
    for (const item of queue) {
      const result = await postToSheet(item, { queue: false });
      if (result.ok) sentItems.push(item);
      await new Promise(resolve => setTimeout(resolve, 120));
    }
    const sentSet = new Set(sentItems.map(item => JSON.stringify(item)));
    const left = queue.filter(item => !sentSet.has(JSON.stringify(item)));
    saveQueue(left);
    return { sent: sentItems.length, left: left.length };
  }

  function safeStudent(student) {
    const clean = { ...(student || {}) };
    delete clean.password;
    delete clean.passwordHash;
    delete clean.passwordSalt;
    return clean;
  }

  function simplifyScore(score) {
    const clean = { ...(score || {}) };
    if (clean.wrongDetails && typeof clean.wrongDetails !== "string") {
      clean.wrongDetails = JSON.stringify(clean.wrongDetails);
    }
    if (clean.categoryStats && typeof clean.categoryStats !== "string") {
      clean.categoryStats = JSON.stringify(clean.categoryStats);
    }
    return clean;
  }

  async function upsertScore(score) {
    return postToSheet({
      type: "score",
      score: simplifyScore(score)
    });
  }

  async function upsertStudent(student) {
    return postToSheet({
      type: "student",
      student: safeStudent(student)
    });
  }

  async function upsertCustomQuestion(question) {
    return postToSheet({
      type: "customQuestion",
      customQuestion: question || {}
    });
  }

  async function uploadSchoolName(schoolName) {
    return postToSheet({
      type: "schoolName",
      schoolName: schoolName || ""
    });
  }

  async function uploadAll(payload) {
    const students = (payload.students || []).map(safeStudent);
    const scores = (payload.scores || []).map(simplifyScore);
    const customQuestions = payload.customQuestions || [];

    await postToSheet({ type: "schoolName", schoolName: payload.schoolName || "" });

    if (students.length) {
      await postToSheet({ type: "bulkStudents", students });
    }
    if (scores.length) {
      const chunkSize = 40;
      for (let i = 0; i < scores.length; i += chunkSize) {
        await postToSheet({ type: "bulkScores", scores: scores.slice(i, i + chunkSize) });
        await new Promise(resolve => setTimeout(resolve, 180));
      }
    }
    if (customQuestions.length) {
      await postToSheet({ type: "bulkCustomQuestions", customQuestions });
    }

    const flushed = await flushQueue();
    return {
      students: students.length,
      scores: scores.length,
      customQuestions: customQuestions.length,
      queuedLeft: flushed.left
    };
  }

  async function downloadAll() {
    throw new Error("Download balik dari Google Sheets tidak tersedia pada mode GitHub Pages. Buka Google Sheets langsung untuk melihat data.");
  }

  async function downloadForStudent() {
    return {
      students: [],
      scores: [],
      customQuestions: [],
      schoolName: ""
    };
  }

  async function claimTeacherDevice() {
    return status();
  }

  async function refreshCloudRole() {
    init();
    await flushQueue();
    return status();
  }

  function status() {
    return {
      ready: state.ready,
      authReady: state.authReady,
      message: state.message,
      schoolId: state.schoolId,
      uid: state.uid,
      role: state.role,
      teacherCloudReady: state.teacherCloudReady,
      lastSyncAt: state.lastSyncAt,
      queued: getQueue().length
    };
  }

  window.KAFirebase = {
    init,
    isReady: () => state.ready,
    status,
    refreshCloudRole,
    claimTeacherDevice,
    uploadAll,
    downloadAll,
    downloadForStudent,
    upsertStudent,
    upsertScore,
    upsertCustomQuestion,
    uploadSchoolName,
    flushQueue
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
