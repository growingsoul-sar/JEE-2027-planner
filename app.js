"use strict";

const STORAGE_KEY = "jee2027_tracker_v2";
const LEGACY_STORAGE_KEY = "jee2027_tracker_v1";
const ACCOUNT_UID_KEY = "jee2027_account_uid";
const DEFAULT_GOAL_MINUTES = 360;
const DEFAULT_EXAM_DATE = "2027-01-20";
const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const CHAPTERS = [
  { id: "p1-1", subject: "Physics", tier: 1, name: "Current Electricity", note: "Kirchhoff, Meter Bridge, Drift Velocity" },
  { id: "p1-2", subject: "Physics", tier: 1, name: "Electrostatics & Capacitance", note: "Gauss Law, Potential, RC networks" },
  { id: "p1-3", subject: "Physics", tier: 1, name: "Modern Physics", note: "Dual Nature, Atoms, Nuclei" },
  { id: "p1-4", subject: "Physics", tier: 1, name: "Ray & Wave Optics", note: "Lens/Mirror, Prism, YDSE" },
  { id: "p1-5", subject: "Physics", tier: 1, name: "Magnetic Effects & Magnetism", note: "Biot-Savart, Ampere, Dipole torque" },
  { id: "p1-6", subject: "Physics", tier: 1, name: "Semiconductors & Logic Gates", note: "Diodes, Zener, Logic Gates" },
  { id: "p2-1", subject: "Physics", tier: 2, name: "Units, Dimensions & Errors", note: "Dimensional analysis, Vernier/Screw" },
  { id: "p2-2", subject: "Physics", tier: 2, name: "KTG & Thermodynamics", note: "RMS speed, Isothermal/Adiabatic" },
  { id: "p2-3", subject: "Physics", tier: 2, name: "EMI & Alternating Current", note: "Faraday/Lenz, LCR, Resonance" },
  { id: "p2-4", subject: "Physics", tier: 2, name: "EM Waves", note: "Spectrum order & displacement current" },
  { id: "p2-5", subject: "Physics", tier: 2, name: "Gravitation", note: "Orbital/escape velocity, g variation" },
  { id: "p2-6", subject: "Physics", tier: 2, name: "Kinematics & NLM", note: "Relative motion, Friction, Pulleys" },
  { id: "p2-7", subject: "Physics", tier: 2, name: "Work, Energy, Power & Circular", note: "Work-energy theorem, Vertical circle" },
  { id: "p3-1", subject: "Physics", tier: 3, name: "Rotational Motion", note: "MOI basics; revisit based on your plan" },
  { id: "p3-2", subject: "Physics", tier: 3, name: "Solids & Fluids", note: "Excess pressure, Bernoulli basics" },
  { id: "p3-3", subject: "Physics", tier: 3, name: "SHM & Waves", note: "Core concepts and formulas" },
  { id: "p3-4", subject: "Physics", tier: 3, name: "COM & Collisions", note: "Momentum conservation basics" },
  { id: "c1-1", subject: "Chemistry", tier: 1, name: "Coordination Compounds", note: "VBT, CFT, Isomerism, NCERT" },
  { id: "c1-2", subject: "Chemistry", tier: 1, name: "d- & f-Block Elements", note: "Line-by-line NCERT" },
  { id: "c1-3", subject: "Chemistry", tier: 1, name: "Chemical Bonding", note: "VSEPR, Hybridization, MOT" },
  { id: "c1-4", subject: "Chemistry", tier: 1, name: "Kinetics & Electrochemistry", note: "First-order, Nernst, Kohlrausch" },
  { id: "c1-5", subject: "Chemistry", tier: 1, name: "Solutions & Mole Concept", note: "Colligative properties, Stoichiometry" },
  { id: "c2-1", subject: "Chemistry", tier: 2, name: "Biomolecules", note: "Amino acids, DNA/RNA, Vitamins" },
  { id: "c2-2", subject: "Chemistry", tier: 2, name: "GOC Basics", note: "Acidity, basicity, stability" },
  { id: "c2-3", subject: "Chemistry", tier: 2, name: "Periodic Table & Atomic Structure", note: "Trends, Quantum numbers, Bohr" },
  { id: "c2-4", subject: "Chemistry", tier: 2, name: "Thermodynamics & Equilibrium", note: "Gibbs, Kp/Kc, Le Chatelier" },
  { id: "c2-5", subject: "Chemistry", tier: 2, name: "12th Organic Named Reactions", note: "NCERT reagents & tests" },
  { id: "c2-6", subject: "Chemistry", tier: 2, name: "p-Block Trends", note: "General group trends" },
  { id: "c3-1", subject: "Chemistry", tier: 3, name: "Deep Organic Mechanisms", note: "Revisit after core topics" },
  { id: "c3-2", subject: "Chemistry", tier: 3, name: "Ionic Equilibrium", note: "Practise calculations in steps" },
  { id: "c3-3", subject: "Chemistry", tier: 3, name: "Salt Analysis", note: "Revise from your chosen source" },
  { id: "m1-1", subject: "Maths", tier: 1, name: "3D Geometry & Vectors", note: "Shortest distance, lines, dot/cross" },
  { id: "m1-2", subject: "Maths", tier: 1, name: "Matrices & Determinants", note: "Adjoint, Inverse, Cramer's rule" },
  { id: "m1-3", subject: "Maths", tier: 1, name: "Sequences & Series", note: "AP/GP, AM-GM" },
  { id: "m1-4", subject: "Maths", tier: 1, name: "Definite Integration & Area", note: "King's property, Leibniz, bounds" },
  { id: "m1-5", subject: "Maths", tier: 1, name: "Differential Equations", note: "Linear DE, Separable, Homogeneous" },
  { id: "m2-1", subject: "Maths", tier: 2, name: "Statistics & Probability", note: "Mean/Variance, Bayes theorem" },
  { id: "m2-2", subject: "Maths", tier: 2, name: "Binomial Theorem", note: "General term, Remainder" },
  { id: "m2-3", subject: "Maths", tier: 2, name: "Quadratic & Sets/Relations", note: "Roots, Equivalence relations" },
  { id: "m2-4", subject: "Maths", tier: 2, name: "Limits, Continuity & Diff.", note: "Standard limits, continuity, derivatives" },
  { id: "m2-5", subject: "Maths", tier: 2, name: "Straight Lines & Circles", note: "Core formulas and question practice" },
  { id: "m3-1", subject: "Maths", tier: 3, name: "Conic Sections", note: "Build from your current strengths" },
  { id: "m3-2", subject: "Maths", tier: 3, name: "Complex Numbers", note: "Modulus, argument, core problems" },
  { id: "m3-3", subject: "Maths", tier: 3, name: "Permutations & Combinations", note: "Basic counting and restrictions" },
  { id: "m3-4", subject: "Maths", tier: 3, name: "Indefinite Integration & AOD", note: "Review alongside calculus practice" },
  { id: "m3-5", subject: "Maths", tier: 3, name: "Trig Equations & ITF", note: "Identities and principal values" }
];

const CHAPTER_IDS = new Set(CHAPTERS.map((chapter) => chapter.id));
let preferredDayStartHour = 0;
let state = loadState();
preferredDayStartHour = state.dayStartHour || 0;
let firebaseApp = null;
let firebaseAuth = null;
let firestore = null;
let firebaseUser = null;
let firebaseReadyPromise = null;
let activeRoom = null;
let roomChapterOverrides = {};
let roomMembers = {};
let roomListeners = [];
let publishTimeout = null;
let heartbeatTimer = null;
let roomOperationPending = false;
let storageWarning = "";
let accountStateReady = false;
let accountStatePromise = Promise.resolve();
let cloudStateDirty = false;
let cloudStateRevision = 0;
let profileListener = null;
let profileWriteTimeout = null;
let collaborationPosts = [];
let lastPlannerDate = todayKey();

function todayKey(date = new Date()) {
  const startHour = preferredDayStartHour === 6 ? 6 : 0;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const hour = Number(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hourCycle: "h23"
  }).format(date));
  const adjusted = new Date(`${values.year}-${values.month}-${values.day}T12:00:00Z`);
  if (startHour === 6 && hour < 6) adjusted.setUTCDate(adjusted.getUTCDate() - 1);
  return adjusted.toISOString().slice(0, 10);
}

function totalPyqsAttempted(progress = state.progress) {
  return getChapters().reduce((total, chapter) => total + (Number(progress[chapter.id]?.pyqCount) || 0), 0);
}

function isIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function blankDay(goalMinutes = null) {
  return { total: 0, subjects: { Physics: 0, Chemistry: 0, Maths: 0 }, goalMinutes };
}

function defaultState() {
  return {
    name: "You",
    profileBio: "",
    profileAvatar: "avatar-1",
    dayStartHour: 0,
    theme: "midnight",
    targetChapterIds: [],
    roomId: "",
    progress: {},
    reviewDue: {},
    customChapters: [],
    chapterOverrides: {},
    hiddenChapterIds: [],
    logs: { [todayKey()]: blankDay(DEFAULT_GOAL_MINUTES) },
    dailyGoalMinutes: DEFAULT_GOAL_MINUTES,
    examDate: DEFAULT_EXAM_DATE,
    timer: { elapsedMs: 0, startedAt: null, subject: "Physics" },
    mocks: []
  };
}

function normalizeCustomChapters(raw) {
  if (!Array.isArray(raw)) return [];
  const ids = new Set(CHAPTER_IDS);
  const chapters = [];
  for (const chapter of raw) {
    if (!chapter || typeof chapter !== "object"
        || typeof chapter.id !== "string"
        || !/^custom-[A-Za-z0-9-]{8,64}$/.test(chapter.id)
        || ids.has(chapter.id)
        || !SUBJECTS.includes(chapter.subject)
        || ![1, 2, 3].includes(Number(chapter.tier))
        || typeof chapter.name !== "string"
        || !chapter.name.trim()) continue;
    ids.add(chapter.id);
    chapters.push(normalizeChapterDefinition(chapter));
    if (chapters.length >= 100) break;
  }
  return chapters;
}

function normalizeChapterTasks(raw) {
  if (!Array.isArray(raw)) return [];
  const ids = new Set();
  const tasks = [];
  for (const task of raw.slice(0, 8)) {
    if (!task || typeof task.id !== "string" || !/^task-[A-Za-z0-9-]{8,64}$/.test(task.id)
        || ids.has(task.id) || typeof task.label !== "string" || !task.label.trim()) continue;
    ids.add(task.id);
    tasks.push({ id: task.id, label: task.label.trim().slice(0, 60) });
  }
  return tasks;
}

function normalizeChapterDefinition(chapter, defaults = {}) {
  const note = typeof chapter.note === "string" ? chapter.note.trim().slice(0, 500) : "";
  const label = (value, fallback) => (
    typeof value === "string" && value.trim() ? value.trim().slice(0, 32) : fallback
  );
  return {
    id: chapter.id,
    subject: chapter.subject || defaults.subject,
    tier: Number(chapter.tier ?? defaults.tier),
    name: chapter.name.trim().slice(0, 80),
    note,
    revLabel: label(chapter.revLabel, defaults.revLabel || "Rev"),
    pyqLabel: label(chapter.pyqLabel, defaults.pyqLabel || "PYQ"),
    tasks: normalizeChapterTasks(chapter.tasks)
  };
}

function normalizeChapterOverrides(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const overrides = {};
  for (const [id, value] of Object.entries(raw)) {
    const base = CHAPTERS.find((chapter) => chapter.id === id);
    if (!base || !value || typeof value !== "object") continue;
    if (!SUBJECTS.includes(value.subject) || ![1, 2, 3].includes(Number(value.tier))
        || typeof value.name !== "string" || !value.name.trim()) continue;
    overrides[id] = normalizeChapterDefinition({ ...base, ...value, id }, base);
  }
  return overrides;
}

function getChapters() {
  const hidden = new Set(state.hiddenChapterIds);
  const overrides = activeRoom ? roomChapterOverrides : state.chapterOverrides;
  return CHAPTERS
    .filter((chapter) => !hidden.has(chapter.id))
    .map((chapter) => ({ ...chapter, ...(overrides[chapter.id] || {}) }))
    .concat(state.customChapters);
}

function hasChapterId(id) {
  return CHAPTER_IDS.has(id) || state.customChapters.some((chapter) => chapter.id === id);
}

function normalizeDay(value) {
  const day = blankDay();
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    day.total = Math.floor(value);
    return day;
  }
  if (!value || typeof value !== "object") return day;
  for (const subject of SUBJECTS) {
    const minutes = Number(value.subjects?.[subject]);
    if (Number.isFinite(minutes) && minutes >= 0) day.subjects[subject] = Math.floor(minutes);
  }
  const total = Number(value.total);
  day.total = Number.isFinite(total) && total >= 0
    ? Math.floor(total)
    : SUBJECTS.reduce((sum, subject) => sum + day.subjects[subject], 0);
  const goal = Number(value.goalMinutes);
  day.goalMinutes = Number.isFinite(goal) && goal >= 60 && goal <= 900
    ? Math.round(goal / 30) * 30
    : null;
  return day;
}

function normalizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const rawGoal = Number(raw.dailyGoalMinutes ?? DEFAULT_GOAL_MINUTES);
  const dailyGoalMinutes = Number.isFinite(rawGoal)
    ? Math.min(900, Math.max(60, Math.round(rawGoal / 30) * 30))
    : DEFAULT_GOAL_MINUTES;

  const customChapters = normalizeCustomChapters(raw.customChapters);
  const chapterOverrides = normalizeChapterOverrides(raw.chapterOverrides);
  const allowedChapterIds = new Set([...CHAPTER_IDS, ...customChapters.map((chapter) => chapter.id)]);
  const chapterDefinitions = new Map([
    ...CHAPTERS.map((chapter) => [chapter.id, { ...chapter, ...(chapterOverrides[chapter.id] || {}) }]),
    ...customChapters.map((chapter) => [chapter.id, chapter])
  ]);
  const progress = {};
  if (raw.progress && typeof raw.progress === "object") {
    for (const [id, value] of Object.entries(raw.progress)) {
      if (!allowedChapterIds.has(id) || !value || typeof value !== "object") continue;
      const pyqCount = Number(value.pyqCount);
      const taskIds = new Set((chapterDefinitions.get(id)?.tasks || []).map((task) => task.id));
      const tasks = {};
      if (value.tasks && typeof value.tasks === "object") {
        for (const [taskId, complete] of Object.entries(value.tasks)) {
          if (taskIds.has(taskId) && complete === true) tasks[taskId] = true;
        }
      }
      progress[id] = {
        rev: value.rev === true,
        pyq: value.pyq === true,
        pyqCount: Number.isInteger(pyqCount) && pyqCount >= 0 ? Math.min(pyqCount, 10000) : 0,
        tasks
      };
    }
  }

  const reviewDue = {};
  if (raw.reviewDue && typeof raw.reviewDue === "object") {
    for (const [id, date] of Object.entries(raw.reviewDue)) {
      if (allowedChapterIds.has(id) && isIsoDate(date)) reviewDue[id] = date;
    }
  }

  const logs = {};
  if (raw.logs && typeof raw.logs === "object") {
    for (const [date, value] of Object.entries(raw.logs)) {
      if (isIsoDate(date)) logs[date] = normalizeDay(value);
    }
  }
  if (!logs[todayKey()]) logs[todayKey()] = blankDay(dailyGoalMinutes);
  else if (!Number.isFinite(logs[todayKey()].goalMinutes)) logs[todayKey()].goalMinutes = dailyGoalMinutes;

  const timer = raw.timer && typeof raw.timer === "object" ? raw.timer : {};
  const elapsedMs = Number(timer.elapsedMs ?? (Number(timer.elapsedSec) * 1000));
  const roomId = typeof raw.roomId === "string" ? raw.roomId.toUpperCase() : "";
  const hiddenChapterIds = Array.isArray(raw.hiddenChapterIds)
    ? [...new Set(raw.hiddenChapterIds.filter((id) => CHAPTER_IDS.has(id)))]
    : [];
  const mocks = Array.isArray(raw.mocks) ? raw.mocks.filter((mock) => (
    mock && isIsoDate(mock.date)
    && Number.isFinite(Number(mock.score))
    && Number.isFinite(Number(mock.total))
    && Number(mock.total) > 0
  )).map((mock) => ({
    date: mock.date,
    score: Number(mock.score),
    total: Number(mock.total),
    correct: mock.correct !== null && mock.correct !== undefined && Number.isInteger(Number(mock.correct)) && Number(mock.correct) >= 0
      ? Number(mock.correct)
      : null,
    incorrect: mock.incorrect !== null && mock.incorrect !== undefined && Number.isInteger(Number(mock.incorrect)) && Number(mock.incorrect) >= 0
      ? Number(mock.incorrect)
      : null,
    note: typeof mock.note === "string" ? mock.note.slice(0, 140) : ""
  })) : [];

  return {
    ...base,
    name: typeof raw.name === "string" ? raw.name.slice(0, 24) : base.name,
    profileBio: typeof raw.profileBio === "string" ? raw.profileBio.slice(0, 180) : "",
    profileAvatar: ["avatar-1", "avatar-2", "avatar-3", "avatar-4"].includes(raw.profileAvatar) ? raw.profileAvatar : "avatar-1",
    dayStartHour: Number(raw.dayStartHour) === 6 ? 6 : 0,
    theme: ["midnight", "ocean", "sunset"].includes(raw.theme) ? raw.theme : "midnight",
    targetChapterIds: Array.isArray(raw.targetChapterIds)
      ? [...new Set(raw.targetChapterIds.filter((id) => typeof id === "string"))].slice(0, 200)
      : [],
    roomId: /^[A-HJ-NP-Z2-9]{6}$/.test(roomId) ? roomId : "",
    progress,
    reviewDue,
    customChapters,
    chapterOverrides,
    hiddenChapterIds,
    logs,
    dailyGoalMinutes,
    examDate: isIsoDate(raw.examDate) ? raw.examDate : base.examDate,
    timer: {
      elapsedMs: Number.isFinite(elapsedMs) && elapsedMs > 0 ? Math.min(elapsedMs, 86400000) : 0,
      startedAt: Number.isFinite(Number(timer.startedAt)) && Number(timer.startedAt) > 0 ? Number(timer.startedAt) : null,
      subject: SUBJECTS.includes(timer.subject) ? timer.subject : "Physics"
    },
    mocks
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : defaultState();
  } catch (error) {
    storageWarning = `Could not read saved data from this browser: ${error.message}`;
    return defaultState();
  }
}

function saveState() {
  let saved = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageWarning = "";
  } catch (error) {
    saved = false;
    storageWarning = `Could not save data in this browser: ${error.message}`;
  }
  if (firebaseUser && accountStateReady) {
    cloudStateDirty = true;
    cloudStateRevision++;
    scheduleCloudSave();
  }
  renderStorageNotice();
  return saved;
}

function profileDocument(uid = firebaseUser?.uid) {
  return firestore.collection("userData").doc(uid);
}

function applyAppearance() {
  document.body.classList.remove("theme-ocean", "theme-sunset");
  if (state.theme === "ocean") document.body.classList.add("theme-ocean");
  if (state.theme === "sunset") document.body.classList.add("theme-sunset");
  preferredDayStartHour = state.dayStartHour === 6 ? 6 : 0;
}

function renderSettings() {
  document.getElementById("profile-name").value = state.name;
  document.getElementById("profile-bio").value = state.profileBio || "";
  document.getElementById("profile-avatar").value = state.profileAvatar || "avatar-1";
  document.getElementById("day-start-hour").value = String(state.dayStartHour || 0);
  renderAvatarPreview();
  (document.querySelectorAll ? document.querySelectorAll("[data-theme]") : []).forEach((button) => {
    const active = button.dataset.theme === state.theme;
    button.classList.toggle("active", active);
    button.setAttribute("aria-checked", String(active));
  });
  const targetList = document.getElementById("target-chapter-list");
  targetList.replaceChildren();
  const selected = new Set(state.targetChapterIds || []);
  for (const chapter of getChapters()) {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.dataset.targetId = chapter.id;
    checkbox.checked = selected.has(chapter.id);
    const text = document.createElement("span");
    text.textContent = `${chapter.subject} · ${chapter.name}`;
    label.append(checkbox, text);
    targetList.append(label);
  }
}

function renderAvatarPreview() {
  const symbols = { "avatar-1": "A", "avatar-2": "O", "avatar-3": "F", "avatar-4": "M" };
  document.getElementById("profile-avatar-preview").textContent =
    symbols[document.getElementById("profile-avatar").value] || "A";
}

function renderAccountStatus(message, isError = false) {
  const status = document.getElementById("account-status");
  status.textContent = message;
  status.classList.toggle("error", isError);
  document.getElementById("google-sign-in").hidden = Boolean(firebaseUser);
  document.getElementById("google-sign-out").hidden = !firebaseUser;
}

function renderState() {
  renderChecklist();
  renderStats();
  renderMockList();
  renderTimer();
  applyAppearance();
  document.getElementById("user-name").value = state.name;
  document.getElementById("timer-subject").value = state.timer.subject;
  document.getElementById("exam-date").value = state.examDate;
}

function applyCloudState(raw) {
  if (profileWriteTimeout) clearTimeout(profileWriteTimeout);
  profileWriteTimeout = null;
  cloudStateDirty = false;
  state = normalizeState(raw);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(ACCOUNT_UID_KEY, firebaseUser.uid);
  } catch (error) {
    storageWarning = `Could not cache account data in this browser: ${error.message}`;
    renderStorageNotice();
  }
  renderState();
  publishRoomState();
}

function scheduleCloudSave() {
  if (profileWriteTimeout) clearTimeout(profileWriteTimeout);
  profileWriteTimeout = setTimeout(() => {
    profileWriteTimeout = null;
    flushCloudState();
  }, 400);
}

async function flushCloudState() {
  if (!firebaseUser || !accountStateReady || !firestore) return;
  const uid = firebaseUser.uid;
  const revision = cloudStateRevision;
  if (profileWriteTimeout) clearTimeout(profileWriteTimeout);
  profileWriteTimeout = null;
  try {
    await profileDocument(uid).set({
      state: JSON.parse(JSON.stringify(state)),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    if (firebaseUser?.uid === uid && revision === cloudStateRevision) cloudStateDirty = false;
  } catch (error) {
    renderAccountStatus(`Account sync failed: ${error.message}`, true);
    throw error;
  }
}

function renderStorageNotice() {
  const notice = document.getElementById("storage-notice");
  if (!notice) return;
  notice.textContent = storageWarning;
  notice.hidden = !storageWarning;
  notice.classList.toggle("error", Boolean(storageWarning && storageWarning.startsWith("Could not")));
}

function getTodayLog() {
  if (!state.logs[todayKey()]) state.logs[todayKey()] = blankDay(state.dailyGoalMinutes);
  return state.logs[todayKey()];
}

function getTodayMinutes() {
  return getTodayLog().total;
}

function formatStudyTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (!hours) return `${remaining}m`;
  return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
}

function getElapsedMs() {
  const timer = state.timer;
  return timer.elapsedMs + (timer.startedAt ? Math.max(0, Date.now() - timer.startedAt) : 0);
}

function getChecklistCounts(chapters = getChapters(), progress = state.progress) {
  let done = 0;
  let total = 0;
  for (const chapter of chapters) {
    const item = progress[chapter.id] || {};
    const tasks = chapter.tasks || [];
    done += Number(Boolean(item.rev)) + Number(Boolean(item.pyq));
    done += tasks.reduce((count, task) => count + Number(item.tasks?.[task.id] === true), 0);
    total += 2 + tasks.length;
  }
  return { done, total };
}

function isChapterComplete(chapter, progress = state.progress[chapter.id] || {}) {
  return Boolean(progress.rev && progress.pyq)
    && (chapter.tasks || []).every((task) => progress.tasks?.[task.id] === true);
}

function calcPct(progress = state.progress) {
  const { done, total } = getChecklistCounts(getChapters(), progress);
  return total ? Math.round((done / total) * 100) : 0;
}

function completedTierOne(progress = state.progress) {
  const chapters = getChapters().filter((chapter) => chapter.tier === 1);
  const complete = chapters.filter((chapter) => isChapterComplete(chapter, progress[chapter.id])).length;
  return `${complete}/${chapters.length}`;
}

function updateCountdown() {
  const target = new Date(`${state.examDate}T09:00:00+05:30`).getTime();
  const diff = Math.max(0, target - Date.now());
  const units = {
    "cd-days": Math.floor(diff / 86400000),
    "cd-hours": Math.floor((diff % 86400000) / 3600000),
    "cd-mins": Math.floor((diff % 3600000) / 60000),
    "cd-secs": Math.floor((diff % 60000) / 1000)
  };
  for (const [id, value] of Object.entries(units)) {
    document.getElementById(id).textContent = id === "cd-days" ? String(value) : String(value).padStart(2, "0");
  }
}

function refreshForCalendarDay() {
  const currentDate = todayKey();
  if (currentDate === lastPlannerDate) return false;
  lastPlannerDate = currentDate;
  getTodayLog();
  saveState();
  renderStats();
  return true;
}

function renderStats() {
  const allCounts = getChecklistCounts();
  const pct = allCounts.total ? Math.round((allCounts.done / allCounts.total) * 100) : 0;
  const overallProgress = document.getElementById("overall-progress");
  document.getElementById("overall-count").textContent = `${allCounts.done} / ${allCounts.total} items`;
  document.getElementById("overall-pct").textContent = `${pct}%`;
  document.getElementById("overall-bar").style.width = `${pct}%`;
  overallProgress.setAttribute("aria-valuenow", String(pct));

  const metricsEl = document.getElementById("subject-metrics");
  metricsEl.replaceChildren();
  for (const subject of SUBJECTS) {
    const chapters = getChapters().filter((chapter) => chapter.subject === subject);
    const { done, total } = getChecklistCounts(chapters);
    const metric = document.createElement("div");
    metric.className = `metric subject-${subject.toLowerCase()}`;
    const label = document.createElement("span");
    label.textContent = subject;
    const value = document.createElement("strong");
    value.textContent = `${done} / ${total}`;
    const percent = document.createElement("small");
    percent.textContent = `${total ? Math.round((done / total) * 100) : 0}%`;
    metric.append(label, value, percent);
    metricsEl.append(metric);
  }

  const minutes = getTodayMinutes();
  document.getElementById("today-logged").textContent = formatStudyTime(minutes);
  document.getElementById("daily-goal").value = String(state.dailyGoalMinutes / 60);
  const goalPercent = Math.min(100, Math.round((minutes / state.dailyGoalMinutes) * 100));
  document.getElementById("goal-bar").style.width = `${goalPercent}%`;
  document.getElementById("goal-progress").setAttribute("aria-valuenow", String(goalPercent));
  document.getElementById("subject-today").textContent = SUBJECTS
    .map((subject) => `${subject}: ${formatStudyTime(getTodayLog().subjects[subject])}`)
    .join(" · ");
  renderGuidance();
  renderWeekChart();
  renderAllTimeHistory();
  renderDeveloperStats();
  renderFriendRoom();
}

function renderGuidance() {
  const chapters = getChapters();
  const targetIds = new Set(state.targetChapterIds || []);
  const targetNext = chapters.find((chapter) => targetIds.has(chapter.id) && !isChapterComplete(chapter));
  const weakSubject = SUBJECTS.map((subject) => {
    const chaptersForSubject = chapters.filter((chapter) => chapter.subject === subject);
    const { done, total } = getChecklistCounts(chaptersForSubject);
    return { subject, pct: total ? done / total : 1 };
  }).sort((a, b) => a.pct - b.pct)[0]?.subject;
  const next = targetNext || chapters.find((chapter) => (
    chapter.subject === weakSubject
    && chapter.tier === 1
    && !isChapterComplete(chapter)
  )) || SUBJECTS.map((subject) => chapters.find((chapter) => (
    chapter.subject === subject && chapter.tier === 1 && !isChapterComplete(chapter)
  ))).find(Boolean);
  const activeIds = new Set(chapters.map((chapter) => chapter.id));
  const dueCount = Object.entries(state.reviewDue).filter(([id, date]) => activeIds.has(id) && date <= todayKey()).length;
  const guidance = dueCount
    ? `You have ${dueCount} chapter review${dueCount === 1 ? "" : "s"} due. Clear one short revision before picking up a new topic.`
    : next
      ? `A useful next move: ${next.subject} — ${next.name}. Try a focused 25-minute review, then a small PYQ set. Check off each part when it is genuinely done.`
      : chapters.length
        ? "You have completed the Tier 1 revision and PYQ checklist. Review your mock mistakes, then choose the next chapter that best fits your current plan."
        : "Add a chapter that matches what you are studying next.";
  document.getElementById("daily-guidance").textContent = guidance;
  const goal = state.dailyGoalMinutes;
  const logged = getTodayMinutes();
  document.getElementById("streak-note").textContent = logged >= goal
    ? "Daily goal reached — nice work"
    : `${formatStudyTime(Math.max(0, goal - logged))} to your daily goal`;
}

function renderWeekChart() {
  const chart = document.getElementById("week-chart");
  chart.replaceChildren();
  const today = new Date(`${todayKey()}T12:00:00+05:30`);
  const days = [];
  let weeklyTotal = 0;
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - offset);
    const key = todayKey(date);
    const log = state.logs[key] || blankDay();
    weeklyTotal += log.total;
    days.push({ date, key, log });
  }
  const max = Math.max(
    state.dailyGoalMinutes,
    ...days.map(({ log }) => log.total),
    ...days.map(({ log }) => Number(log.goalMinutes) || 0),
    1
  );
  for (const { date, key, log } of days) {
    const column = document.createElement("div");
    column.className = "day-column";
    column.setAttribute("aria-label", `${key}: ${formatStudyTime(log.total)} study time`);
    const bars = document.createElement("div");
    bars.className = "stacked-bars";
    for (const subject of SUBJECTS) {
      const bar = document.createElement("span");
      bar.className = `day-bar ${subject.toLowerCase()}`;
      const height = log.total ? Math.max(2, (log.subjects[subject] / max) * 100) : 0;
      bar.style.height = `${height}%`;
      bars.append(bar);
    }
    const value = document.createElement("small");
    value.textContent = log.total ? formatStudyTime(log.total) : "—";
    const label = document.createElement("span");
    label.textContent = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "Asia/Kolkata" }).format(date);
    column.append(bars, value, label);
    chart.append(column);
  }
  document.getElementById("weekly-total").textContent = `${Math.round(weeklyTotal / 60 * 10) / 10}h this week`;

  const table = document.getElementById("week-table-body");
  table.replaceChildren();
  for (const { date, log } of days) {
    const row = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = new Intl.DateTimeFormat("en-IN", {
      weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata"
    }).format(date);
    row.append(label);
    for (const subject of SUBJECTS) {
      const cell = document.createElement("td");
      cell.textContent = `${(log.subjects[subject] / 60).toFixed(1)}h`;
      row.append(cell);
    }
    const total = document.createElement("td");
    const goal = Number.isFinite(log.goalMinutes) ? log.goalMinutes : null;
    total.textContent = `${(log.total / 60).toFixed(1)}h / ${goal === null ? "—" : `${(goal / 60).toFixed(1)}h`}`;
    if (goal !== null && log.total >= goal) total.className = "goal-met";
    row.append(total);
    table.append(row);
  }
}

function formatHistoryDate(date) {
  return new Date(`${date}T12:00:00+05:30`).toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric"
  });
}

function renderAllTimeHistory() {
  const studyBody = document.getElementById("all-study-history");
  const mockBody = document.getElementById("all-mock-history");
  if (!studyBody || !mockBody) return;
  const days = Object.entries(state.logs).sort(([a], [b]) => b.localeCompare(a));
  const totalMinutes = days.reduce((sum, [, day]) => sum + normalizeDay(day).total, 0);
  const trackedGoals = days.filter(([, day]) => Number.isFinite(day.goalMinutes));
  const achievedGoals = trackedGoals.filter(([, day]) => day.total >= day.goalMinutes).length;
  document.getElementById("history-summary").textContent =
    `${formatStudyTime(totalMinutes)} studied across ${days.length} recorded days · ${achievedGoals}/${trackedGoals.length} tracked daily goals reached · ${state.mocks.length} mock tests saved`;

  studyBody.replaceChildren();
  if (!days.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 7;
    cell.textContent = "No study days recorded yet.";
    row.append(cell);
    studyBody.append(row);
  }
  for (const [date, rawDay] of days) {
    const day = normalizeDay(rawDay);
    const row = document.createElement("tr");
    const dateCell = document.createElement("th");
    dateCell.scope = "row";
    dateCell.textContent = formatHistoryDate(date);
    row.append(dateCell);
    for (const subject of SUBJECTS) {
      const cell = document.createElement("td");
      cell.textContent = `${(day.subjects[subject] / 60).toFixed(1)}h`;
      row.append(cell);
    }
    const studied = document.createElement("td");
    studied.textContent = formatStudyTime(day.total);
    const target = document.createElement("td");
    target.textContent = Number.isFinite(day.goalMinutes) ? formatStudyTime(day.goalMinutes) : "Not recorded";
    const result = document.createElement("td");
    result.textContent = Number.isFinite(day.goalMinutes)
      ? day.total >= day.goalMinutes ? "Reached" : "Not reached"
      : "—";
    if (result.textContent === "Reached") result.className = "goal-met";
    row.append(studied, target, result);
    studyBody.append(row);
  }

  mockBody.replaceChildren();
  const mocks = [...state.mocks].sort((a, b) => b.date.localeCompare(a.date));
  if (!mocks.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "No mock tests recorded yet.";
    row.append(cell);
    mockBody.append(row);
  }
  for (const mock of mocks) {
    const row = document.createElement("tr");
    const date = document.createElement("th");
    date.scope = "row";
    date.textContent = formatHistoryDate(mock.date);
    const score = document.createElement("td");
    score.textContent = `${mock.score} / ${mock.total}`;
    const percent = document.createElement("td");
    percent.textContent = `${Math.round((mock.score / mock.total) * 100)}%`;
    const counts = document.createElement("td");
    counts.textContent = Number.isInteger(mock.correct) && Number.isInteger(mock.incorrect)
      ? `${mock.correct} / ${mock.incorrect}`
      : "Not recorded";
    const reflection = document.createElement("td");
    reflection.textContent = mock.note || "—";
    row.append(date, score, percent, counts, reflection);
    mockBody.append(row);
  }
}

function renderDeveloperStats() {
  const container = document.getElementById("developer-stats");
  if (!container) return;
  container.replaceChildren();
  const completed = getChapters().filter((chapter) => {
    return isChapterComplete(chapter);
  }).length;
  const totalMinutes = Object.values(state.logs).reduce((total, day) => total + normalizeDay(day).total, 0);
  const entries = [
    ["Account UID", firebaseUser?.uid || "Signed out"],
    ["Cloud state", accountStateReady ? "Connected" : "Not connected"],
    ["Room", activeRoom || "None"],
    ["Completed chapters", `${completed} / ${getChapters().length}`],
    ["PYQs attempted", String(totalPyqsAttempted())],
    ["Review reminders due", String(Object.values(state.reviewDue).filter((date) => date <= todayKey()).length)],
    ["Today's goal", `${(state.dailyGoalMinutes / 60).toFixed(1)}h`],
    ["Today's study time", formatStudyTime(getTodayMinutes())],
    ["Logged study time", formatStudyTime(totalMinutes)],
    ["Mock tests", String(state.mocks.length)],
    ["Saved study days", String(Object.keys(state.logs).length)],
    ["Timer state", state.timer.startedAt ? "Running" : "Stopped"]
  ];
  for (const [label, value] of entries) {
    const item = document.createElement("div");
    item.className = "developer-stat";
    const strong = document.createElement("strong");
    strong.textContent = value;
    item.append(strong, document.createTextNode(label));
    container.append(item);
  }
}

function renderMockList() {
  const list = document.getElementById("mock-list");
  list.replaceChildren();
  const mocks = [...state.mocks].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  if (!mocks.length) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No mocks logged yet. Add one after your next test.";
    list.append(empty);
    return;
  }
  for (const mock of mocks) {
    const item = document.createElement("li");
    const date = document.createElement("span");
    date.textContent = new Date(`${mock.date}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const score = document.createElement("strong");
    score.textContent = `${mock.score} / ${mock.total}`;
    const details = document.createElement("span");
    const accuracy = Number.isInteger(mock.correct) && Number.isInteger(mock.incorrect)
      ? ` · ${Math.round((mock.correct / Math.max(1, mock.correct + mock.incorrect)) * 100)}% accuracy`
      : "";
    details.textContent = `${Math.round((mock.score / mock.total) * 100)}% score${accuracy}${mock.note ? ` · ${mock.note}` : ""}`;
    item.append(date, score, details);
    list.append(item);
  }
}

function renderChecklist() {
  const query = document.getElementById("search-input").value.trim().toLowerCase();
  const subjectFilter = document.getElementById("filter-subject").value;
  const tierFilter = document.getElementById("filter-tier").value;
  const container = document.getElementById("checklist-container");
  const allChapters = getChapters();
  const filtered = allChapters.filter((chapter) => {
    if (subjectFilter !== "ALL" && chapter.subject !== subjectFilter) return false;
    if (tierFilter !== "ALL" && String(chapter.tier) !== tierFilter) return false;
    const searchText = [
      chapter.name,
      chapter.note,
      chapter.revLabel,
      chapter.pyqLabel,
      ...(chapter.tasks || []).map((task) => task.label)
    ].join(" ").toLowerCase();
    return !query || searchText.includes(query);
  });

  container.replaceChildren();
  for (const subject of SUBJECTS) {
    for (const tier of [1, 2, 3]) {
      const chapters = filtered.filter((chapter) => chapter.subject === subject && chapter.tier === tier);
      if (!chapters.length) continue;
      const group = document.createElement("section");
      const heading = document.createElement("h3");
      heading.className = `group-title tier-${tier}`;
      heading.textContent = `${subject} — Tier ${tier}`;
      group.append(heading);
      for (const chapter of chapters) {
        const progress = state.progress[chapter.id] || {};
        const row = document.createElement("div");
        const completed = isChapterComplete(chapter, progress);
        row.className = `chapter-row subject-${chapter.subject.toLowerCase()} tier-${chapter.tier}${completed ? " completed" : ""}`;
        const details = document.createElement("div");
        details.className = "chapter-row-main";
        const name = document.createElement("div");
        name.className = "chapter-name";
        name.textContent = chapter.name;
        const note = document.createElement("div");
        note.className = "chapter-note";
        note.textContent = chapter.note;
        details.append(name, note);
        const reviewDate = state.reviewDue[chapter.id];
        if (reviewDate) {
          const reminder = document.createElement("div");
          reminder.className = "review-reminder";
          reminder.textContent = reviewDate <= todayKey() ? "Revision reminder due" : `Review again on ${reviewDate}`;
          details.append(reminder);
          if (reviewDate <= todayKey() && progress.rev) {
            const reviewedButton = document.createElement("button");
            reviewedButton.type = "button";
            reviewedButton.className = "reviewed-button";
            reviewedButton.dataset.reviewId = chapter.id;
            reviewedButton.textContent = "Reviewed — remind me in 7 days";
            details.append(reviewedButton);
          }
        }
        const checks = document.createElement("div");
        checks.className = "checks";
        for (const [field, labelText] of [["rev", chapter.revLabel || "Rev"], ["pyq", chapter.pyqLabel || "PYQ"]]) {
          const label = document.createElement("label");
          const input = document.createElement("input");
          input.type = "checkbox";
          input.dataset.id = chapter.id;
          input.dataset.field = field;
          input.checked = progress[field] === true;
          label.append(input, document.createTextNode(labelText));
          checks.append(label);
        }
        for (const task of chapter.tasks || []) {
          const label = document.createElement("label");
          const input = document.createElement("input");
          input.type = "checkbox";
          input.dataset.id = chapter.id;
          input.dataset.field = "task";
          input.dataset.taskId = task.id;
          input.checked = progress.tasks?.[task.id] === true;
          label.append(input, document.createTextNode(task.label));
          checks.append(label);
        }
        const pyqCount = document.createElement("label");
        pyqCount.className = "pyq-count-label";
        pyqCount.append(document.createTextNode("PYQs"));
        const pyqInput = document.createElement("input");
        pyqInput.type = "number";
        pyqInput.min = "0";
        pyqInput.max = "10000";
        pyqInput.step = "1";
        pyqInput.className = "pyq-count";
        pyqInput.dataset.id = chapter.id;
        pyqInput.dataset.field = "pyqCount";
        pyqInput.value = String(progress.pyqCount || 0);
        pyqInput.setAttribute("aria-label", `${chapter.name} PYQs attempted`);
        pyqCount.append(pyqInput);
        checks.append(pyqCount);
        const actions = document.createElement("div");
        actions.className = "chapter-actions";
        actions.append(checks);
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "chapter-edit ghost";
        edit.dataset.editId = chapter.id;
        edit.textContent = "Edit";
        edit.setAttribute("aria-label", `Edit ${chapter.name}`);
        actions.append(edit);
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "chapter-remove ghost";
        remove.dataset.removeId = chapter.id;
        remove.textContent = CHAPTER_IDS.has(chapter.id) ? "Hide" : "Delete";
        remove.setAttribute("aria-label", `${CHAPTER_IDS.has(chapter.id) ? "Hide" : "Delete"} ${chapter.name}`);
        actions.append(remove);
        row.append(details, actions);
        group.append(row);
      }
      container.append(group);
    }
  }
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No chapters match those filters.";
    container.append(empty);
  }

  const hidden = CHAPTERS.filter((chapter) => state.hiddenChapterIds.includes(chapter.id));
  const hiddenPanel = document.getElementById("hidden-chapters-panel");
  hiddenPanel.hidden = hidden.length === 0;
  document.getElementById("hidden-chapters-summary").textContent = `Hidden built-in chapters (${hidden.length})`;
  const hiddenList = document.getElementById("hidden-chapter-list");
  hiddenList.replaceChildren();
  for (const chapter of hidden) {
    const overrides = activeRoom ? roomChapterOverrides : state.chapterOverrides;
    const definition = { ...chapter, ...(overrides[chapter.id] || {}) };
    const item = document.createElement("div");
    item.className = "hidden-chapter-item";
    const name = document.createElement("span");
    name.textContent = `${definition.subject} · ${definition.name}`;
    const restore = document.createElement("button");
    restore.type = "button";
    restore.className = "btn ghost";
    restore.dataset.restoreId = chapter.id;
    restore.textContent = "Restore";
    item.append(name, restore);
    hiddenList.append(item);
  }
}

function roomStatus(message, isError = false) {
  const status = document.getElementById("connection-status");
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function cleanRoomListeners() {
  for (const unsubscribe of roomListeners) unsubscribe();
  roomListeners = [];
  roomChapterOverrides = {};
  if (publishTimeout) clearTimeout(publishTimeout);
  publishTimeout = null;
  if (heartbeatTimer) clearInterval(heartbeatTimer);
  heartbeatTimer = null;
}

function roomDocument(roomId = activeRoom) {
  return firestore.collection("studyRooms").doc(roomId);
}

function isFirebaseConfigured() {
  const config = window.FIREBASE_CONFIG;
  return Boolean(config && ["apiKey", "authDomain", "projectId", "appId"].every((key) => (
    typeof config[key] === "string" && config[key] && !config[key].includes("YOUR_")
  )));
}

function updateRoomUrl(roomId) {
  const url = new URL(location.href);
  url.hash = roomId ? `room=${roomId}` : "";
  history.replaceState(null, "", url);
}

function makeRoomId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

async function ensureFirebase() {
  if (!firebaseReadyPromise) {
    firebaseReadyPromise = (async () => {
      if (!window.firebase) {
        throw new Error("Firebase SDK did not load. Check your connection and reload the page.");
      }
      if (!isFirebaseConfigured()) {
        throw new Error("Room sync is not configured. See README.md for the Firebase setup.");
      }
      const config = window.FIREBASE_CONFIG;
      firebaseApp = firebase.apps.length
        ? firebase.app()
        : firebase.initializeApp(config);
      firebaseAuth = firebaseApp.auth();
      firestore = firebaseApp.firestore();
      await new Promise((resolve, reject) => {
        let initialState = true;
        firebaseAuth.onAuthStateChanged((user) => {
          firebaseUser = user;
          const firstState = initialState;
          initialState = false;
          accountStatePromise = handleAccountState(user);
          accountStatePromise.then(() => {
            if (firstState) resolve();
          }).catch((error) => {
            if (firstState) reject(error);
            else renderAccountStatus(`Could not load account data: ${error.message}`, true);
          });
        }, (error) => {
          reject(error);
        });
      });
    })().catch((error) => {
      firebaseReadyPromise = null;
      throw error;
    });
  }
  return firebaseReadyPromise;
}

async function handleAccountState(user) {
  accountStateReady = false;
  if (profileWriteTimeout) clearTimeout(profileWriteTimeout);
  profileWriteTimeout = null;
  cloudStateDirty = false;
  cloudStateRevision++;
  if (profileListener) profileListener();
  profileListener = null;
  if (!user) {
    if (activeRoom) cleanRoomListeners();
    activeRoom = null;
    roomMembers = {};
    collaborationPosts = [];
    renderAccountStatus("Sign in with Google to sync progress across devices.");
    renderFriendRoom();
    renderCollaborationFeed();
    return;
  }

  let previousUid = "";
  try {
    previousUid = localStorage.getItem(ACCOUNT_UID_KEY) || "";
  } catch (error) {
    storageWarning = `Could not read this browser's account cache: ${error.message}`;
    renderStorageNotice();
  }
  if (previousUid && previousUid !== user.uid) state = defaultState();
  const profileRef = profileDocument(user.uid);
  const snapshot = await profileRef.get();
  if (snapshot.exists && snapshot.data()?.state) {
    state = normalizeState(snapshot.data().state);
  } else {
    if (previousUid && previousUid !== user.uid) state = defaultState();
    await profileRef.set({
      state: JSON.parse(JSON.stringify(state)),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
  try {
    localStorage.setItem(ACCOUNT_UID_KEY, user.uid);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    storageWarning = `Could not cache account data in this browser: ${error.message}`;
    renderStorageNotice();
  }
  accountStateReady = true;
  renderState();
  renderAccountStatus(`Synced to ${user.email || "your Google account"}.`);
  profileListener = profileRef.onSnapshot((profile) => {
    if (firebaseUser?.uid !== user.uid || cloudStateDirty) return;
    if (!profile.exists || !profile.data()?.state) return;
    applyCloudState(profile.data().state);
  }, (error) => {
    renderAccountStatus(`Account sync failed: ${error.message}`, true);
  });
  if (state.roomId) connectRoom(state.roomId);
}

async function signInWithGoogle() {
  await ensureFirebase();
  if (firebaseUser) return;
  const provider = new firebase.auth.GoogleAuthProvider();
  await firebaseAuth.signInWithPopup(provider);
  await accountStatePromise;
}

async function ensureSignedIn() {
  await ensureFirebase();
  if (!firebaseUser) await signInWithGoogle();
  await accountStatePromise;
  if (!firebaseUser) throw new Error("Sign in with Google to use shared rooms.");
}

async function signOut() {
  if (!firebaseAuth) return;
  if (firebaseUser && accountStateReady) await flushCloudState();
  await firebaseAuth.signOut();
}

function memberSnapshot() {
  const log = getTodayLog();
  const mock = [...state.mocks].sort((a, b) => b.date.localeCompare(a.date))[0];
  const latestMock = mock ? {
    date: mock.date,
    score: mock.score,
    total: mock.total,
    accuracy: Number.isInteger(mock.correct) && Number.isInteger(mock.incorrect)
      ? Math.round((mock.correct / Math.max(1, mock.correct + mock.incorrect)) * 100)
      : null
  } : null;
  const subjectProgress = Object.fromEntries(SUBJECTS.map((subject) => {
    const chapters = getChapters().filter((chapter) => chapter.subject === subject);
    const { done, total } = getChecklistCounts(chapters);
    return [subject, total ? Math.round((done / total) * 100) : 0];
  }));
  return {
    name: state.name || "Study partner",
    profileBio: state.profileBio || "",
    profileAvatar: state.profileAvatar || "avatar-1",
    dayStartHour: state.dayStartHour || 0,
    pct: calcPct(),
    tierOne: completedTierOne(),
    pyqsAttempted: totalPyqsAttempted(),
    subjectProgress,
    date: todayKey(),
    minsToday: log.total,
    subjectMinutes: log.subjects,
    latestMock,
    chapterProgress: getChapters().map((chapter) => ({
      ...chapter,
      rev: state.progress[chapter.id]?.rev === true,
      pyq: state.progress[chapter.id]?.pyq === true,
      pyqCount: Number(state.progress[chapter.id]?.pyqCount) || 0,
      tasksDone: Object.fromEntries((chapter.tasks || []).map((task) => [
        task.id,
        state.progress[chapter.id]?.tasks?.[task.id] === true
      ]))
    })),
    studyHistory: state.logs
  };
}

function publishRoomState() {
  if (!activeRoom || !firebaseUser) return;
  if (publishTimeout) clearTimeout(publishTimeout);
  publishTimeout = setTimeout(() => {
    roomDocument().collection("members").doc(firebaseUser.uid).set({
      ...memberSnapshot(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true })
      .then(() => roomStatus("Live room synced"))
      .catch((error) => roomStatus(`Room update failed: ${error.message}`, true));
  }, 180);
}

function renderFriendRoom() {
  const list = document.getElementById("members-list");
  const active = Boolean(activeRoom && firebaseUser);
  document.getElementById("copy-invite").disabled = !active;
  document.getElementById("leave-room").hidden = !active;
  document.getElementById("open-room-stats").disabled = !active;
  document.getElementById("open-notes").disabled = !active;
  const invite = document.getElementById("room-invite");
  if (active) {
    invite.hidden = false;
    document.getElementById("invite-url").value = buildInviteUrl();
    document.getElementById("room-code").value = activeRoom;
  } else {
    invite.hidden = true;
    document.getElementById("invite-url").value = "";
  }

  list.replaceChildren();
  if (!active) {
    document.getElementById("room-stats-modal").hidden = true;
    document.getElementById("collaboration-modal").hidden = true;
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Create a room to invite your study partner.";
    list.append(empty);
    return;
  }

  const members = Object.entries(roomMembers).sort(([a], [b]) => (
    a === firebaseUser.uid ? -1 : b === firebaseUser.uid ? 1 : 0
  ));
  if (!members.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Connecting to your room…";
    list.append(empty);
    return;
  }
  for (const [uid, member] of members) {
    if (!member || typeof member !== "object") continue;
    const box = document.createElement("article");
    box.className = "compare-box";
    const title = document.createElement("div");
    title.className = "compare-title";
    title.textContent = `${member.name || "Study partner"}${uid === firebaseUser.uid ? " (you)" : ""}`;
    if (member.profileBio) {
      const bio = document.createElement("div");
      bio.className = "member-presence";
      bio.textContent = member.profileBio;
      box.append(title, bio);
    } else {
      box.append(title);
    }
    const stat = document.createElement("div");
    stat.className = "compare-stat";
    const isToday = member.date === todayKey();
    stat.textContent = `${Number(member.pct) || 0}% checklist · ${isToday ? formatStudyTime(Number(member.minsToday) || 0) : "0m"} today · Tier 1 ${member.tierOne || "0/0"} · ${Number(member.pyqsAttempted) || 0} PYQs`;
    const online = document.createElement("div");
    online.className = "member-presence";
    const updatedAt = typeof member.updatedAt?.toMillis === "function" ? member.updatedAt.toMillis() : 0;
    online.textContent = Date.now() - updatedAt < 90000 ? "Online now" : "Last shared progress saved";
    box.append(stat, online);
    if (member.subjectProgress && typeof member.subjectProgress === "object") {
      const subjects = document.createElement("div");
      subjects.className = "member-presence";
      subjects.textContent = `Syllabus: ${SUBJECTS.map((subject) => `${subject} ${Number(member.subjectProgress[subject]) || 0}%`).join(" · ")}`;
      box.append(subjects);
    }
    if (member.latestMock && member.latestMock.date) {
      const mock = document.createElement("div");
      mock.className = "member-mock";
      const accuracy = Number.isFinite(member.latestMock.accuracy) ? ` · ${member.latestMock.accuracy}% accuracy` : "";
      mock.textContent = `Latest mock (${member.latestMock.date}): ${member.latestMock.score}/${member.latestMock.total}${accuracy}`;
      box.append(mock);
    }
    if (member.subjectMinutes && member.date === todayKey()) {
      const subjects = document.createElement("div");
      subjects.className = "member-presence";
      subjects.textContent = SUBJECTS.map((subject) => `${subject} ${formatStudyTime(Number(member.subjectMinutes[subject]) || 0)}`).join(" · ");
      box.append(subjects);
    }
    if (Array.isArray(member.chapterProgress) && member.chapterProgress.length) {
      const details = document.createElement("details");
      details.className = "member-chapters";
      const summary = document.createElement("summary");
      summary.textContent = `Chapter checklist · full history (${member.chapterProgress.length})`;
      const table = document.createElement("table");
      table.className = "member-chapters-table";
      table.innerHTML = "<thead><tr><th>Subject</th><th>Chapter</th><th>Rev</th><th>PYQ</th><th>Tasks</th></tr></thead>";
      const tbody = document.createElement("tbody");
      for (const chapter of member.chapterProgress) {
        if (!chapter || typeof chapter.name !== "string") continue;
        const row = document.createElement("tr");
        const taskDone = (chapter.tasks || []).filter((task) => chapter.tasksDone?.[task.id]).length;
        const taskTotal = (chapter.tasks || []).length;
        const cells = [
          chapter.subject,
          chapter.name,
          chapter.rev ? "✓" : "—",
          chapter.pyq ? `✓ (${Number(chapter.pyqCount) || 0})` : "—",
          taskTotal ? `${taskDone}/${taskTotal}` : "—"
        ];
        cells.forEach((value, index) => {
          const cell = document.createElement("td");
          cell.textContent = value;
          if (index >= 2 && value !== "—" && value !== "0/0") cell.className = "done";
          row.append(cell);
        });
        tbody.append(row);
      }
      table.append(tbody);
      details.append(summary, table);
      if (member.studyHistory && typeof member.studyHistory === "object") {
        const history = document.createElement("div");
        history.className = "friend-history";
        const historyTable = document.createElement("table");
        historyTable.className = "member-chapters-table";
        historyTable.innerHTML = "<thead><tr><th>Date</th><th>Studied</th><th>Physics</th><th>Chemistry</th><th>Maths</th></tr></thead>";
        const historyBody = document.createElement("tbody");
        Object.entries(member.studyHistory).sort(([a], [b]) => b.localeCompare(a)).forEach(([date, day]) => {
          const row = document.createElement("tr");
          [date, formatStudyTime(Number(day.total) || 0),
            formatStudyTime(Number(day.subjects?.Physics) || 0),
            formatStudyTime(Number(day.subjects?.Chemistry) || 0),
            formatStudyTime(Number(day.subjects?.Maths) || 0)].forEach((value) => {
              const cell = document.createElement("td");
              cell.textContent = value;
              row.append(cell);
            });
          historyBody.append(row);
        });
        historyTable.append(historyBody);
        history.append(historyTable);
        details.append(history);
      }
      box.append(details);
    }
    list.append(box);
  }
  if (members.length < 2) {
    const waiting = document.createElement("div");
    waiting.className = "empty-state";
    waiting.textContent = "Waiting for your friend to join with the invite code.";
    list.append(waiting);
  }
}

function renderCollaborationFeed() {
  const feed = document.getElementById("collaboration-feed");
  if (!feed) return;
  const posts = [...collaborationPosts].reverse().slice(0, 100);
  feed.replaceChildren();
  if (!posts.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No shared messages, notes, or polls yet.";
    feed.append(empty);
    return;
  }
  for (const post of posts) {
    const item = document.createElement("article");
    item.className = "feed-item";
    const meta = document.createElement("div");
    meta.className = "feed-meta";
    const author = document.createElement("strong");
    author.textContent = post.name || "Study partner";
    const type = document.createElement("span");
    type.textContent = post.type === "poll" ? "Poll" : post.type === "chat" ? "Chat" : "Note";
    meta.append(author, type);
    const time = document.createElement("span");
    const timestamp = typeof post.createdAt?.toMillis === "function" ? post.createdAt.toMillis() : 0;
    time.textContent = timestamp
      ? new Date(timestamp).toLocaleString("en-IN", { day: "numeric", month:"short", hour:"2-digit", minute:"2-digit" })
      : "Just now";
    meta.append(time);
    if (post.type === "poll") {
      const priority = document.createElement("span");
      priority.className = `poll-priority ${["low", "normal", "high"].includes(post.priority) ? post.priority : "normal"}`;
      priority.textContent = `${post.priority === "high" ? "High" : post.priority === "low" ? "Low" : "Normal"} priority`;
      meta.append(priority);
    }
    const body = document.createElement("p");
    body.textContent = post.text || "";
    item.append(meta, body);
    if (post.type === "poll" && Array.isArray(post.options)) {
      const choices = document.createElement("div");
      choices.className = "poll-options";
      const votes = post.votes && typeof post.votes === "object" ? post.votes : {};
      const ownVotes = Array.isArray(votes[firebaseUser?.uid])
        ? votes[firebaseUser.uid]
        : typeof votes[firebaseUser?.uid] === "string" ? [votes[firebaseUser.uid]] : [];
      for (let index = 0; index < post.options.length; index++) {
        const option = post.options[index];
        const choice = document.createElement("label");
        choice.className = "poll-option";
        const input = document.createElement("input");
        input.type = post.mode === "multiple" ? "checkbox" : "radio";
        input.name = `poll-${post.id}`;
        input.value = option;
        input.checked = ownVotes.includes(option);
        choice.append(input, document.createTextNode(option));
        const count = Object.values(votes).filter((vote) => (
          Array.isArray(vote) ? vote.includes(option) : vote === option
        )).length;
        const result = document.createElement("span");
        result.textContent = `${count} vote${count === 1 ? "" : "s"}${ownVotes.includes(option) ? " · your vote" : ""}`;
        choice.append(result);
        choices.append(choice);
      }
      item.append(choices);
      const actions = document.createElement("div");
      actions.className = "row wrap";
      const vote = document.createElement("button");
      vote.type = "button";
      vote.className = "btn poll-submit-vote";
      vote.dataset.submitPoll = post.id;
      vote.textContent = "Submit vote";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn ghost poll-delete";
      remove.dataset.deletePoll = post.id;
      remove.textContent = "Delete poll";
      actions.append(vote, remove);
      item.append(actions);
    }
    feed.append(item);
  }
  feed.scrollTop = 0;
}

async function sendRoomPost(type, text, options = [], mode = "single", priority = "normal") {
  if (!activeRoom || !firebaseUser) {
    document.getElementById("collaboration-status").textContent = "Join a study room before sharing.";
    return false;
  }
  const cleanText = text.trim();
  if (!cleanText) return false;
  try {
    const id = makeCustomChapterId().slice(7);
    await roomDocument().collection("posts").doc(id).set({
      type,
      uid: firebaseUser.uid,
      name: state.name || firebaseUser.displayName || "Study partner",
      text: cleanText.slice(0, type === "poll" ? 300 : 2000),
      options: type === "poll" ? options.slice(0, 8) : [],
      mode: type === "poll" ? mode : "single",
      priority: type === "poll" ? priority : "normal",
      votes: {},
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    document.getElementById("collaboration-status").textContent = "Shared with your study partner.";
    return true;
  } catch (error) {
    document.getElementById("collaboration-status").textContent = `Could not share: ${error.message}`;
    return false;
  }
}

async function voteInPoll(postId, selectedOptions) {
  const post = collaborationPosts.find((item) => item.id === postId && item.type === "poll");
  if (!post || !firebaseUser || !Array.isArray(selectedOptions)) return;
  const answers = [...new Set(selectedOptions.filter((option) => post.options?.includes(option)))];
  if (!answers.length || (post.mode !== "multiple" && answers.length !== 1)) {
    document.getElementById("collaboration-status").textContent = post.mode === "multiple"
      ? "Choose at least one answer before submitting your vote."
      : "Choose one answer before submitting your vote.";
    return;
  }
  try {
    const votes = { ...(post.votes || {}), [firebaseUser.uid]: answers };
    await roomDocument().collection("posts").doc(postId).set({ votes }, { merge: true });
    document.getElementById("collaboration-status").textContent = "Vote saved.";
  } catch (error) {
    document.getElementById("collaboration-status").textContent = `Could not save vote: ${error.message}`;
  }
}

function initializePollOptionInputs() {
  const container = document.getElementById("poll-options-inputs");
  container.replaceChildren();
  addPollOptionField();
  addPollOptionField();
}

function addPollOptionField() {
  const container = document.getElementById("poll-options-inputs");
  if (container.children.length >= 8) {
    document.getElementById("collaboration-status").textContent = "Polls can have at most eight options.";
    return;
  }
  const usedIndexes = new Set(Array.from(container.children, (field) => Number(field.dataset.optionIndex)));
  const optionIndex = Array.from({ length: 8 }, (_, index) => index).find((index) => !usedIndexes.has(index));
  if (optionIndex === undefined) return;
  const label = document.createElement("label");
  label.dataset.optionIndex = String(optionIndex);
  label.append(document.createTextNode(`Option ${optionIndex + 1}`));
  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = 120;
  input.required = true;
  input.placeholder = `Option ${optionIndex + 1}`;
  input.setAttribute("aria-label", `Poll option ${optionIndex + 1}`);
  label.append(input);
  if (optionIndex >= 2) {
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn ghost poll-remove-option";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove option ${optionIndex + 1}`);
    remove.addEventListener("click", () => label.remove());
    label.append(remove);
  }
  container.append(label);
}

async function deletePoll(postId) {
  const post = collaborationPosts.find((item) => item.id === postId && item.type === "poll");
  if (!post || !activeRoom || !window.confirm("Delete this shared poll and its votes?")) return;
  try {
    await roomDocument().collection("posts").doc(postId).delete();
    document.getElementById("collaboration-status").textContent = "Poll deleted.";
  } catch (error) {
    document.getElementById("collaboration-status").textContent = `Could not delete poll: ${error.message}`;
  }
}

async function clearPastWeekPolls() {
  if (!activeRoom || !window.confirm("Delete all shared polls created in the past 7 days? Notes and chat will stay.")) return;
  try {
    const posts = await roomDocument().collection("posts").get();
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const polls = posts.docs.filter((doc) => {
      const post = doc.data();
      const created = typeof post.createdAt?.toMillis === "function" ? post.createdAt.toMillis() : 0;
      return post.type === "poll" && created >= cutoff;
    });
    await Promise.all(polls.map((doc) => roomDocument().collection("posts").doc(doc.id).delete()));
    document.getElementById("collaboration-status").textContent = polls.length
      ? `Deleted ${polls.length} poll${polls.length === 1 ? "" : "s"} from the past 7 days.`
      : "There are no polls from the past 7 days to clear.";
  } catch (error) {
    document.getElementById("collaboration-status").textContent = `Could not clear polls: ${error.message}`;
  }
}

async function seedRoomChapters(roomId, chapters, overrides = {}) {
  const definitions = [...chapters, ...Object.values(overrides)];
  if (!definitions.length) return;
  const collection = roomDocument(roomId).collection("chapters");
  const existing = await collection.get();
  const existingIds = new Set(existing.docs.map((chapter) => chapter.id));
  await Promise.all(definitions.filter((chapter) => !existingIds.has(chapter.id)).map((chapter) => (
    collection.doc(chapter.id).set(chapter)
  )));
}

function attachRoomListeners(roomId, chapterSeeds = [], overrideSeeds = {}) {
  cleanRoomListeners();
  activeRoom = roomId;
  state.roomId = roomId;
  roomMembers = {};
  updateRoomUrl(roomId);
  saveState();
  document.getElementById("room-code").value = roomId;

  const roomRef = roomDocument(roomId);
  roomListeners.push(roomRef.onSnapshot((snapshot) => {
    if (!snapshot.exists) {
      roomStatus("This room no longer exists.", true);
      return;
    }
    const memberIds = snapshot.data().memberUids;
    if (!Array.isArray(memberIds) || !memberIds.includes(firebaseUser.uid)) {
      cleanRoomListeners();
      activeRoom = null;
      state.roomId = "";
      roomMembers = {};
      saveState();
      updateRoomUrl("");
      renderFriendRoom();
      roomStatus("You are no longer a member of this room.", true);
    }
  }, (error) => roomStatus(`Room update failed: ${error.message}`, true)));

  roomListeners.push(roomRef.collection("members").onSnapshot((snapshot) => {
    roomMembers = Object.fromEntries(snapshot.docs.map((doc) => [doc.id, doc.data()]));
    renderFriendRoom();
  }, (error) => roomStatus(`Member sync failed: ${error.message}`, true)));

  roomListeners.push(roomRef.collection("chapters").onSnapshot((snapshot) => {
    const definitions = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    state.customChapters = normalizeCustomChapters(
      definitions.filter((chapter) => !CHAPTER_IDS.has(chapter.id))
    );
    roomChapterOverrides = normalizeChapterOverrides(Object.fromEntries(
      definitions.filter((chapter) => CHAPTER_IDS.has(chapter.id)).map((chapter) => [chapter.id, chapter])
    ));
    state.chapterOverrides = { ...state.chapterOverrides, ...roomChapterOverrides };
    saveState();
    renderChecklist();
    renderStats();
    publishRoomState();
  }, (error) => roomStatus(`Chapter sync failed: ${error.message}`, true)));

  roomListeners.push(roomRef.collection("posts").onSnapshot((snapshot) => {
    collaborationPosts = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    collaborationPosts.sort((a, b) => {
      const aTime = typeof a.createdAt?.toMillis === "function" ? a.createdAt.toMillis() : 0;
      const bTime = typeof b.createdAt?.toMillis === "function" ? b.createdAt.toMillis() : 0;
      return aTime - bTime;
    });
    renderCollaborationFeed();
  }, (error) => {
    document.getElementById("collaboration-status").textContent = `Room messages failed to load: ${error.message}`;
  }));

  renderFriendRoom();
  renderCollaborationFeed();
  publishRoomState();
  heartbeatTimer = setInterval(publishRoomState, 30000);
  seedRoomChapters(roomId, chapterSeeds, overrideSeeds)
    .catch((error) => roomStatus(`Room connected, but custom chapters could not sync: ${error.message}`, true));
}

async function connectRoom(roomId, { create = false } = {}) {
  const code = roomId.trim().toUpperCase();
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
    roomStatus("Enter a valid 6-character room code.", true);
    return;
  }
  if (activeRoom && activeRoom !== code) {
    roomStatus("Leave your current room before joining another one.", true);
    return;
  }
  roomStatus("Connecting to room…");
  try {
    await ensureSignedIn();
    const roomRef = roomDocument(code);
    if (!create) {
      await firestore.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(roomRef);
        if (!snapshot.exists) throw new Error("Room not found. Check the invite code.");
        const members = snapshot.data().memberUids;
        if (!Array.isArray(members)) throw new Error("This room has invalid member data.");
        if (members.includes(firebaseUser.uid)) return;
        if (members.length >= 2) throw new Error("This room already has two members.");
        transaction.update(roomRef, {
          memberUids: firebase.firestore.FieldValue.arrayUnion(firebaseUser.uid)
        });
      });
    }
    const localChapters = [...state.customChapters];
    attachRoomListeners(code, localChapters);
  } catch (error) {
    roomStatus(error.message || "Could not connect to the room.", true);
  }
}

async function createRoom() {
  if (roomOperationPending) return;
  if (activeRoom) {
    roomStatus("Leave your current room before creating another one.", true);
    return;
  }
  roomOperationPending = true;
  document.getElementById("create-room").disabled = true;
  document.getElementById("join-room").disabled = true;
  const chapterSeeds = [...state.customChapters];
  const overrideSeeds = { ...state.chapterOverrides };
  try {
    await ensureSignedIn();
    let createdCode = "";
    for (let attempt = 0; attempt < 5 && !createdCode; attempt++) {
      const code = makeRoomId();
      const ref = roomDocument(code);
      const created = await firestore.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (snapshot.exists) return false;
        transaction.set(ref, {
          code,
          memberUids: [firebaseUser.uid],
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return true;
      });
      if (created) createdCode = code;
    }
    if (!createdCode) throw new Error("Could not reserve a room code. Please try again.");
    attachRoomListeners(createdCode, chapterSeeds, overrideSeeds);
    roomStatus("Room ready. Copy the invite link and send it to your friend.");
  } catch (error) {
    roomStatus(error.message || "Room creation failed.", true);
  } finally {
    roomOperationPending = false;
    document.getElementById("create-room").disabled = false;
    document.getElementById("join-room").disabled = false;
  }
}

async function joinRoom() {
  if (roomOperationPending) return;
  roomOperationPending = true;
  document.getElementById("create-room").disabled = true;
  document.getElementById("join-room").disabled = true;
  try {
    await connectRoom(document.getElementById("room-code").value);
  } finally {
    roomOperationPending = false;
    document.getElementById("create-room").disabled = false;
    document.getElementById("join-room").disabled = false;
  }
}

async function leaveRoom() {
  const leavingRoom = activeRoom;
  const leavingUser = firebaseUser;
  cleanRoomListeners();
  activeRoom = null;
  roomChapterOverrides = {};
  roomMembers = {};
  state.roomId = "";
  saveState();
  updateRoomUrl("");
  renderChecklist();
  renderStats();
  renderFriendRoom();
  if (leavingRoom && leavingUser) {
    try {
      const ref = roomDocument(leavingRoom);
      const snapshot = await ref.get();
      if (snapshot.exists) {
        const members = snapshot.data().memberUids || [];
        if (members.includes(leavingUser.uid)) {
          await firestore.runTransaction(async (transaction) => {
            const current = await transaction.get(ref);
            if (!current.exists) return;
            const currentMembers = current.data().memberUids || [];
            if (!currentMembers.includes(leavingUser.uid)) return;
            if (currentMembers.length === 1) {
              transaction.delete(ref);
            } else {
              transaction.update(ref, {
                memberUids: firebase.firestore.FieldValue.arrayRemove(leavingUser.uid)
              });
            }
          });
        }
      }
    } catch (error) {
      roomStatus(`You left this device's room view, but could not free the room seat: ${error.message}`, true);
      return;
    }
  }
  roomStatus("You left the room.");
}

function buildInviteUrl(roomId = activeRoom) {
  const url = new URL(location.href);
  url.hash = `room=${roomId}`;
  return url.toString();
}

async function copyInvite() {
  if (!activeRoom) return;
  const inviteUrl = buildInviteUrl();
  try {
    await navigator.clipboard.writeText(inviteUrl);
    roomStatus("Invite link copied — send it privately to your friend.");
  } catch {
    const input = document.getElementById("invite-url");
    input.focus();
    input.select();
    roomStatus("Clipboard unavailable. The invite link is selected below; copy it manually.");
  }
}

function addMinutes(minutes, subject = state.timer.subject) {
  if (!Number.isFinite(minutes) || minutes <= 0 || !SUBJECTS.includes(subject)) return;
  const log = getTodayLog();
  log.total += minutes;
  log.subjects[subject] += minutes;
  saveState();
  renderStats();
  publishRoomState();
}

function startTimer() {
  if (state.timer.startedAt) {
    state.timer.elapsedMs = getElapsedMs();
    state.timer.startedAt = null;
    document.getElementById("timer-toggle").textContent = "Resume";
  } else {
    state.timer.startedAt = Date.now();
    document.getElementById("timer-toggle").textContent = "Pause";
  }
  saveState();
  renderTimer();
}

function renderTimer() {
  const totalSeconds = Math.floor(getElapsedMs() / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  document.getElementById("timer-display").textContent = `${hours}:${minutes}:${seconds}`;
  document.getElementById("timer-toggle").textContent = state.timer.startedAt
    ? "Pause"
    : totalSeconds > 0 ? "Resume" : "Start";
  document.getElementById("timer-subject").disabled = Boolean(state.timer.startedAt);
}

function logTimer() {
  const minutes = Math.round(getElapsedMs() / 60000);
  state.timer.elapsedMs = 0;
  state.timer.startedAt = null;
  saveState();
  if (minutes > 0) addMinutes(minutes, state.timer.subject);
  renderTimer();
}

function discardTimer() {
  state.timer.elapsedMs = 0;
  state.timer.startedAt = null;
  saveState();
  renderTimer();
}

function makeCustomChapterId() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return `custom-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function makeChapterTaskId() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return `task-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function chapterNotice(message, isError = false) {
  const notice = document.getElementById("chapter-status");
  notice.textContent = message;
  notice.classList.toggle("error", isError);
}

function openChapterEditor(id) {
  const chapter = getChapters().find((item) => item.id === id);
  if (!chapter) return;
  document.getElementById("chapter-editor-id").value = id;
  document.getElementById("chapter-editor-name").value = chapter.name;
  document.getElementById("chapter-editor-subject").value = chapter.subject;
  document.getElementById("chapter-editor-tier").value = String(chapter.tier);
  document.getElementById("chapter-editor-rev-label").value = chapter.revLabel || "Rev";
  document.getElementById("chapter-editor-pyq-label").value = chapter.pyqLabel || "PYQ";
  document.getElementById("chapter-editor-note").value = chapter.note || "";
  document.getElementById("chapter-editor-tasks").value = (chapter.tasks || [])
    .map((task) => task.label).join("\n");
  document.getElementById("chapter-editor-status").textContent = "";
  document.getElementById("chapter-editor-modal").hidden = false;
}

function setChapterDefinition(chapter) {
  if (CHAPTER_IDS.has(chapter.id)) {
    state.chapterOverrides[chapter.id] = chapter;
    if (activeRoom) roomChapterOverrides[chapter.id] = chapter;
    return;
  }
  state.customChapters = state.customChapters.map((item) => item.id === chapter.id ? chapter : item);
}

async function saveChapterEdits(event) {
  event.preventDefault();
  const id = document.getElementById("chapter-editor-id").value;
  const chapter = getChapters().find((item) => item.id === id);
  if (!chapter) return;
  const name = document.getElementById("chapter-editor-name").value.trim();
  const subject = document.getElementById("chapter-editor-subject").value;
  const tier = Number(document.getElementById("chapter-editor-tier").value);
  const revLabel = document.getElementById("chapter-editor-rev-label").value.trim();
  const pyqLabel = document.getElementById("chapter-editor-pyq-label").value.trim();
  const note = document.getElementById("chapter-editor-note").value.trim();
  const taskLabels = document.getElementById("chapter-editor-tasks").value
    .split(/\r?\n/).map((label) => label.trim()).filter(Boolean);
  const status = document.getElementById("chapter-editor-status");
  if (!name || name.length > 80 || !SUBJECTS.includes(subject) || ![1, 2, 3].includes(tier)
      || !revLabel || revLabel.length > 32 || !pyqLabel || pyqLabel.length > 32 || note.length > 500) {
    status.textContent = "Check the chapter name, subject, tier, checklist labels, and note lengths.";
    return;
  }
  if (taskLabels.length > 8 || taskLabels.some((label) => label.length > 60)
      || new Set(taskLabels.map((label) => label.toLowerCase())).size !== taskLabels.length) {
    status.textContent = "Add up to 8 unique checklist items, with each label under 60 characters.";
    return;
  }
  if (getChapters().some((item) => item.id !== id
      && item.subject === subject && item.name.toLowerCase() === name.toLowerCase())) {
    status.textContent = "That chapter name is already used in this subject.";
    return;
  }

  const priorTasks = chapter.tasks || [];
  const usedTaskIds = new Set();
  const tasks = taskLabels.map((label, index) => {
    const exact = priorTasks.find((task) => (
      !usedTaskIds.has(task.id) && task.label.toLowerCase() === label.toLowerCase()
    ));
    const positional = priorTasks[index];
    const idForTask = exact?.id || (positional && !usedTaskIds.has(positional.id) ? positional.id : makeChapterTaskId());
    usedTaskIds.add(idForTask);
    return { id: idForTask, label };
  });
  const nextChapter = normalizeChapterDefinition({
    ...chapter, name, subject, tier, note, revLabel, pyqLabel, tasks
  });
  const oldPersonal = CHAPTER_IDS.has(id) ? state.chapterOverrides[id] : chapter;
  const oldRoom = roomChapterOverrides[id];
  setChapterDefinition(nextChapter);
  saveState();
  renderChecklist();
  renderStats();

  if (activeRoom) {
    try {
      await roomDocument().collection("chapters").doc(id).set(nextChapter);
      publishRoomState();
    } catch (error) {
      if (CHAPTER_IDS.has(id)) {
        if (oldPersonal) state.chapterOverrides[id] = oldPersonal;
        else delete state.chapterOverrides[id];
        if (oldRoom) roomChapterOverrides[id] = oldRoom;
        else delete roomChapterOverrides[id];
      } else {
        state.customChapters = state.customChapters.map((item) => item.id === id ? chapter : item);
      }
      saveState();
      renderChecklist();
      renderStats();
      status.textContent = `Could not sync chapter changes to the room: ${error.message}`;
      return;
    }
  }
  document.getElementById("chapter-editor-modal").hidden = true;
  chapterNotice(activeRoom
    ? "Chapter changes saved and shared with your study partner."
    : "Chapter changes saved to your account.");
}

async function removeChapter(id) {
  const chapter = getChapters().find((item) => item.id === id);
  if (!chapter) return;
  const isBuiltIn = CHAPTER_IDS.has(id);
  const action = isBuiltIn ? "hide this chapter from your plan" : "delete this custom chapter";
  if (!window.confirm(`Are you sure you want to ${action}?`)) return;

  if (isBuiltIn) {
    state.hiddenChapterIds = [...new Set([...state.hiddenChapterIds, id])];
    saveState();
    renderChecklist();
    renderStats();
    publishRoomState();
    return;
  }

  if (activeRoom) {
    try {
      await roomDocument().collection("chapters").doc(id).delete();
      state.customChapters = state.customChapters.filter((item) => item.id !== id);
      delete state.progress[id];
      delete state.reviewDue[id];
      saveState();
      renderChecklist();
      renderStats();
      publishRoomState();
    } catch (error) {
      roomStatus(`Could not delete the shared chapter: ${error.message}`, true);
    }
    return;
  }

  state.customChapters = state.customChapters.filter((item) => item.id !== id);
  delete state.progress[id];
  delete state.reviewDue[id];
  saveState();
  renderChecklist();
  renderStats();
}

async function addChapter(event) {
  event.preventDefault();
  const name = document.getElementById("chapter-name").value.trim();
  const subject = document.getElementById("chapter-subject").value;
  const tier = Number(document.getElementById("chapter-tier").value);
  const note = document.getElementById("chapter-note").value.trim();
  if (!name || name.length > 80 || !SUBJECTS.includes(subject) || ![1, 2, 3].includes(tier)) return;
  if (getChapters().some((chapter) => (
    chapter.subject === subject && chapter.name.toLowerCase() === name.toLowerCase()
  ))) {
    chapterNotice("That chapter is already in this subject's plan.", true);
    return;
  }
  const chapter = {
    id: makeCustomChapterId(),
    subject,
    tier,
    name,
    note: note.slice(0, 500),
    revLabel: "Rev",
    pyqLabel: "PYQ",
    tasks: []
  };
  state.customChapters.push(chapter);
  saveState();
  renderChecklist();
  renderStats();
  if (activeRoom) {
    try {
      await roomDocument().collection("chapters").doc(chapter.id).set(chapter);
      publishRoomState();
      chapterNotice("Chapter added and shared with your study partner.");
    } catch (error) {
      state.customChapters = state.customChapters.filter((item) => item.id !== chapter.id);
      delete state.progress[chapter.id];
      saveState();
      renderChecklist();
      renderStats();
      chapterNotice(`Chapter was not shared to the room: ${error.message}`, true);
      return;
    }
  } else {
    chapterNotice("Chapter added to your local plan. It will be shared if you create or join a room.");
  }
  document.getElementById("chapter-form").reset();
}

function setCollaborationTab(mode) {
  document.getElementById("notes-panel").hidden = false;
  document.getElementById("chat-panel").hidden = false;
  renderCollaborationFeed();
}

function bindEvents() {
  initializePollOptionInputs();
  document.getElementById("open-settings").addEventListener("click", () => {
    renderSettings();
    document.getElementById("settings-modal").hidden = false;
  });
  document.getElementById("settings-close").addEventListener("click", () => {
    document.getElementById("settings-modal").hidden = true;
  });
  document.getElementById("profile-name").addEventListener("input", (event) => {
    state.name = event.target.value.trim().slice(0, 24) || "You";
    saveState();
    publishRoomState();
  });
  document.getElementById("profile-bio").addEventListener("input", (event) => {
    state.profileBio = event.target.value.trim().slice(0, 180);
    saveState();
    publishRoomState();
  });
  document.getElementById("profile-avatar").addEventListener("change", (event) => {
    state.profileAvatar = event.target.value;
    saveState();
    renderAvatarPreview();
    publishRoomState();
  });
  document.getElementById("day-start-hour").addEventListener("change", (event) => {
    state.dayStartHour = event.target.value === "6" ? 6 : 0;
    applyAppearance();
    saveState();
    renderStats();
    publishRoomState();
  });
  (typeof document.querySelectorAll === "function"
    ? document.querySelectorAll("[data-theme]")
    : []).forEach((button) => {
    button.addEventListener("click", () => {
      state.theme = button.dataset.theme;
      applyAppearance();
      saveState();
      renderSettings();
    });
  });
  document.getElementById("target-chapter-list").addEventListener("change", (event) => {
    if (!event.target.dataset.targetId) return;
    const selected = new Set(state.targetChapterIds || []);
    if (event.target.checked) selected.add(event.target.dataset.targetId);
    else selected.delete(event.target.dataset.targetId);
    state.targetChapterIds = [...selected];
    saveState();
  });
  document.getElementById("google-sign-in").addEventListener("click", async () => {
    renderAccountStatus("Opening Google sign-in…");
    try {
      await signInWithGoogle();
    } catch (error) {
      renderAccountStatus(`Google sign-in failed: ${error.message}`, true);
    }
  });
  document.getElementById("google-sign-out").addEventListener("click", async () => {
    try {
      await signOut();
    } catch (error) {
      renderAccountStatus(`Could not sign out: ${error.message}`, true);
    }
  });

  document.getElementById("open-room-stats").addEventListener("click", () => {
    if (activeRoom) document.getElementById("room-stats-modal").hidden = false;
  });
  document.getElementById("open-notes").addEventListener("click", () => {
    if (activeRoom) document.getElementById("collaboration-modal").hidden = false;
    setCollaborationTab("notes");
  });
  document.getElementById("room-stats-close").addEventListener("click", () => {
    document.getElementById("room-stats-modal").hidden = true;
  });
  document.getElementById("collaboration-close").addEventListener("click", () => {
    document.getElementById("collaboration-modal").hidden = true;
  });
  document.getElementById("open-all-history").addEventListener("click", () => {
    renderAllTimeHistory();
    document.getElementById("history-modal").hidden = false;
  });
  document.getElementById("history-close").addEventListener("click", () => {
    document.getElementById("history-modal").hidden = true;
  });
  for (const modalId of ["room-stats-modal", "collaboration-modal", "history-modal", "chapter-editor-modal", "settings-modal"]) {
    document.getElementById(modalId).addEventListener("click", (event) => {
      if (event.target === event.currentTarget) event.currentTarget.hidden = true;
    });
  }

  document.getElementById("note-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("note-text");
    if (await sendRoomPost("note", input.value)) input.value = "";
  });
  document.getElementById("chat-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("chat-text");
    if (await sendRoomPost("chat", input.value)) input.value = "";
  });
  document.getElementById("poll-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = document.getElementById("poll-question").value.trim();
    const options = Array.from(document.getElementById("poll-options-inputs").children)
      .map((label) => Array.from(label.children).find((child) => child.tagName === "INPUT")?.value.trim() || "");
    const uniqueOptions = new Set(options.map((option) => option.toLowerCase()));
    const mode = document.getElementById("poll-mode").value;
    const priority = document.getElementById("poll-priority").value;
    if (!question || options.length < 2 || options.some((option) => !option) || uniqueOptions.size !== options.length) {
      document.getElementById("collaboration-status").textContent = "Enter a question and at least two different poll options.";
      return;
    }
    if (!["single", "multiple"].includes(mode) || !["low", "normal", "high"].includes(priority)) return;
    if (await sendRoomPost("poll", question, options, mode, priority)) {
      event.target.reset();
      initializePollOptionInputs();
    }
  });
  document.getElementById("add-poll-option").addEventListener("click", addPollOptionField);
  document.getElementById("clear-polls").addEventListener("click", clearPastWeekPolls);
  document.getElementById("collaboration-feed").addEventListener("click", (event) => {
    const remove = event.target.closest("button[data-delete-poll]");
    if (remove) {
      deletePoll(remove.dataset.deletePoll);
      return;
    }
    const submitVote = event.target.closest("button[data-submit-poll]");
    if (submitVote) {
      const card = submitVote.closest(".feed-item");
      const selected = Array.from(card.querySelectorAll("input:checked")).map((input) => input.value);
      voteInPoll(submitVote.dataset.submitPoll, selected);
    }
  });

  document.getElementById("checklist-container").addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !["checkbox", "number"].includes(input.type)) return;
    const { id, field } = input.dataset;
    const chapter = getChapters().find((item) => item.id === id);
    if (!chapter || !["rev", "pyq", "pyqCount", "task"].includes(field)) return;
    if (field === "pyqCount") {
      const count = Number(input.value);
      if (!Number.isInteger(count) || count < 0 || count > 10000) {
        input.value = String(state.progress[id]?.pyqCount || 0);
        return;
      }
      state.progress[id] = { ...(state.progress[id] || {}), pyqCount: count };
    } else if (field === "task") {
      if (!chapter.tasks?.some((task) => task.id === input.dataset.taskId)) return;
      const taskProgress = { ...(state.progress[id]?.tasks || {}) };
      if (input.checked) taskProgress[input.dataset.taskId] = true;
      else delete taskProgress[input.dataset.taskId];
      state.progress[id] = { ...(state.progress[id] || {}), tasks: taskProgress };
    } else {
      state.progress[id] = { ...(state.progress[id] || {}), [field]: input.checked };
    }
    if (field === "rev") {
      if (input.checked) state.reviewDue[id] = addDays(todayKey(), 7);
      else delete state.reviewDue[id];
    }
    saveState();
    renderChecklist();
    renderStats();
    publishRoomState();
  });

  document.getElementById("checklist-container").addEventListener("click", (event) => {
    const reviewButton = event.target.closest("button[data-review-id]");
    if (reviewButton && hasChapterId(reviewButton.dataset.reviewId)) {
      state.reviewDue[reviewButton.dataset.reviewId] = addDays(todayKey(), 7);
      saveState();
      renderChecklist();
      renderStats();
      return;
    }
    const editButton = event.target.closest("button[data-edit-id]");
    if (editButton && hasChapterId(editButton.dataset.editId)) {
      openChapterEditor(editButton.dataset.editId);
      return;
    }
    const removeButton = event.target.closest("button[data-remove-id]");
    if (removeButton && hasChapterId(removeButton.dataset.removeId)) removeChapter(removeButton.dataset.removeId);
  });

  document.getElementById("hidden-chapter-list").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-restore-id]");
    if (!button || !CHAPTER_IDS.has(button.dataset.restoreId)) return;
    state.hiddenChapterIds = state.hiddenChapterIds.filter((id) => id !== button.dataset.restoreId);
    saveState();
    renderChecklist();
    renderStats();
    publishRoomState();
  });

  document.getElementById("chapter-form").addEventListener("submit", addChapter);
  document.getElementById("chapter-editor-form").addEventListener("submit", saveChapterEdits);
  document.getElementById("chapter-editor-close").addEventListener("click", () => {
    document.getElementById("chapter-editor-modal").hidden = true;
  });
  for (const id of ["search-input", "filter-subject", "filter-tier"]) {
    document.getElementById(id).addEventListener("input", renderChecklist);
    document.getElementById(id).addEventListener("change", renderChecklist);
  }

  document.getElementById("user-name").value = state.name;
  document.getElementById("user-name").addEventListener("input", (event) => {
    state.name = event.target.value.trim().slice(0, 24) || "You";
    saveState();
    publishRoomState();
  });

  document.getElementById("room-code").value = state.roomId;
  document.getElementById("room-code").addEventListener("input", (event) => {
    event.target.value = event.target.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "").slice(0, 6);
  });
  document.getElementById("create-room").addEventListener("click", createRoom);
  document.getElementById("join-room").addEventListener("click", joinRoom);
  document.getElementById("copy-invite").addEventListener("click", copyInvite);
  document.getElementById("leave-room").addEventListener("click", leaveRoom);

  document.getElementById("timer-subject").value = state.timer.subject;
  document.getElementById("timer-subject").addEventListener("change", (event) => {
    state.timer.subject = event.target.value;
    saveState();
  });
  document.getElementById("timer-toggle").addEventListener("click", startTimer);
  document.getElementById("timer-log").addEventListener("click", logTimer);
  document.getElementById("add-30").addEventListener("click", () => addMinutes(30));
  document.getElementById("add-60").addEventListener("click", () => addMinutes(60));
  document.getElementById("timer-reset").addEventListener("click", discardTimer);
  document.getElementById("clear-today").addEventListener("click", () => {
    if (!window.confirm("Clear today's study minutes? Your checklist and timer will stay as they are.")) return;
    state.logs[todayKey()] = blankDay(state.dailyGoalMinutes);
    saveState();
    renderStats();
    publishRoomState();
  });

  document.getElementById("daily-goal").addEventListener("change", (event) => {
    const value = Number(event.target.value);
    if (!Number.isFinite(value) || value < 1 || value > 15 || !Number.isInteger(value * 2)) {
      event.target.value = String(state.dailyGoalMinutes / 60);
      return;
    }
    state.dailyGoalMinutes = Math.round(value * 2) * 30;
    getTodayLog().goalMinutes = state.dailyGoalMinutes;
    saveState();
    renderStats();
  });

  document.getElementById("exam-date").value = state.examDate;
  document.getElementById("exam-date").addEventListener("change", (event) => {
    if (!isIsoDate(event.target.value)) return;
    state.examDate = event.target.value;
    saveState();
    updateCountdown();
  });

  document.getElementById("mock-date").value = todayKey();
  document.getElementById("mock-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const date = document.getElementById("mock-date").value;
    const score = Number(document.getElementById("mock-score").value);
    const total = Number(document.getElementById("mock-total").value);
    const correctInput = document.getElementById("mock-correct").value;
    const incorrectInput = document.getElementById("mock-incorrect").value;
    const correct = correctInput === "" ? null : Number(correctInput);
    const incorrect = incorrectInput === "" ? null : Number(incorrectInput);
    const hasPartialAccuracy = (correct === null) !== (incorrect === null);
    if (!isIsoDate(date) || !Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score > total || score < -total) {
      document.getElementById("mock-score").setCustomValidity("Enter a score between -total and total marks.");
      document.getElementById("mock-score").reportValidity();
      return;
    }
    if (hasPartialAccuracy || [correct, incorrect].some((value) => value !== null && (!Number.isInteger(value) || value < 0))) {
      document.getElementById("mock-correct").setCustomValidity("Enter both correct and wrong counts as non-negative whole numbers, or leave both blank.");
      document.getElementById("mock-correct").reportValidity();
      return;
    }
    document.getElementById("mock-score").setCustomValidity("");
    document.getElementById("mock-correct").setCustomValidity("");
    state.mocks.unshift({
      date,
      score,
      total,
      correct,
      incorrect,
      note: document.getElementById("mock-note").value.trim().slice(0, 140)
    });
    saveState();
    renderMockList();
    renderAllTimeHistory();
    publishRoomState();
    event.target.reset();
    document.getElementById("mock-date").value = todayKey();
    document.getElementById("mock-total").value = "300";
    document.getElementById("mock-correct").value = "";
    document.getElementById("mock-incorrect").value = "";
  });

  document.getElementById("reset-all").addEventListener("click", () => {
    if (!window.confirm("Reset your checklist, study logs, timer and mock history? Your current room will also show the reset progress.")) return;
    const roomChapters = [...state.customChapters];
    state = defaultState();
    state.customChapters = roomChapters;
    state.roomId = activeRoom || "";
    saveState();
    renderChecklist();
    renderStats();
    renderMockList();
    renderTimer();
    document.getElementById("user-name").value = state.name;
    document.getElementById("timer-subject").value = state.timer.subject;
    document.getElementById("exam-date").value = state.examDate;
    publishRoomState();
  });

  const inviteCode = new URLSearchParams(location.hash.slice(1)).get("room");
  if (inviteCode && /^[A-HJ-NP-Z2-9]{6}$/i.test(inviteCode)) {
    document.getElementById("room-code").value = inviteCode.toUpperCase();
    roomStatus("Invite code loaded. Enter your name if needed, then join the room.");
  } else if (state.roomId) {
    connectRoom(state.roomId);
  } else {
    roomStatus(isFirebaseConfigured()
      ? "Sign in with Google to create or join a room."
      : "Add your Firebase project config to enable room sync.");
  }
}

async function checkForAppUpdate() {
  const status = document.getElementById("update-status");
  const button = document.getElementById("sync-update");
  button.disabled = true;
  status.textContent = "Saving progress and checking…";
  try {
    if (firebaseUser && accountStateReady) await flushCloudState();
    if (!("serviceWorker" in navigator)) {
      status.textContent = "App update checks are not supported in this browser.";
      return;
    }
    const registration = await navigator.serviceWorker.getRegistration()
      || await navigator.serviceWorker.register("./sw.js");
    await registration.update();
    let waitingWorker = registration.waiting;
    if (!waitingWorker && registration.installing) {
      const worker = registration.installing;
      if (!["installed", "activated", "redundant"].includes(worker.state)) {
        await new Promise((resolve) => {
          worker.addEventListener("statechange", () => {
            if (["installed", "activated", "redundant"].includes(worker.state)) resolve();
          });
        });
      }
      waitingWorker = registration.waiting;
    }
    if (!waitingWorker) {
      status.textContent = "You're using the latest version.";
      return;
    }
    status.textContent = "Installing update…";
    navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
    waitingWorker.postMessage("SKIP_WAITING");
  } catch (error) {
    status.textContent = `Could not check for an app update: ${error.message}`;
  } finally {
    button.disabled = false;
  }
}

function initializeServiceWorker() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.register("./sw.js")
    .catch((error) => {
      storageWarning = `Could not enable offline support: ${error.message}`;
      renderStorageNotice();
    });
}

bindEvents();
renderChecklist();
renderStats();
renderMockList();
renderTimer();
applyAppearance();
renderStorageNotice();
updateCountdown();
document.getElementById("sync-update").addEventListener("click", checkForAppUpdate);
if (window.FIREBASE_CONFIG?.apiKey && !window.FIREBASE_CONFIG.apiKey.includes("YOUR_")) {
  ensureFirebase().catch((error) => console.warn("Firebase preconnection failed; it will retry when you create or join a room.", error));
}
setInterval(() => {
  refreshForCalendarDay();
  updateCountdown();
  if (state.timer.startedAt) renderTimer();
}, 1000);
initializeServiceWorker();
