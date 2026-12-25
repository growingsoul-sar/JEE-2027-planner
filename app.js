const STORAGE_KEY = "jee2027_tracker_v1";
const DAILY_GOAL_MIN = 600;
const TARGET_ISO = "2027-01-20T09:00:00+05:30";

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
  { id: "p3-1", subject: "Physics", tier: 3, name: "Rotational Motion", note: "Low ROI under 26 days; MOI basics" },
  { id: "p3-2", subject: "Physics", tier: 3, name: "Solids & Fluids", note: "Excess pressure, Bernoulli basics" },
  { id: "p3-3", subject: "Physics", tier: 3, name: "SHM & Waves", note: "Core formulas only" },
  { id: "p3-4", subject: "Physics", tier: 3, name: "COM & Collisions", note: "Momentum conservation basics" },

  { id: "c1-1", subject: "Chemistry", tier: 1, name: "Coordination Compounds", note: "VBT, CFT, Isomerism, NCERT" },
  { id: "c1-2", subject: "Chemistry", tier: 1, name: "d- & f-Block Elements", note: "Line-by-line NCERT" },
  { id: "c1-3", subject: "Chemistry", tier: 1, name: "Chemical Bonding", note: "VSEPR, Hybridization, MOT" },
  { id: "c1-4", subject: "Chemistry", tier: 1, name: "Kinetics & Electrochemistry", note: "First-order, Nernst, Kohlrausch" },
  { id: "c1-5", subject: "Chemistry", tier: 1, name: "Solutions & Mole Concept", note: "Colligative properties, Stoichiometry" },
  { id: "c2-1", subject: "Chemistry", tier: 2, name: "Biomolecules", note: "Amino acids, DNA/RNA, Vitamins" },
  { id: "c2-2", subject: "Chemistry", tier: 2, name: "GOC Basics", note: "Acidity, basicity, stability only" },
  { id: "c2-3", subject: "Chemistry", tier: 2, name: "Periodic Table & Atomic Structure", note: "Trends, Quantum numbers, Bohr" },
  { id: "c2-4", subject: "Chemistry", tier: 2, name: "Thermodynamics & Equilibrium", note: "Gibbs, Kp/Kc, Le Chatelier" },
  { id: "c2-5", subject: "Chemistry", tier: 2, name: "12th Organic Named Reactions", note: "NCERT reagents & tests" },
  { id: "c2-6", subject: "Chemistry", tier: 2, name: "p-Block Trends", note: "General group trends" },
  { id: "c3-1", subject: "Chemistry", tier: 3, name: "Deep Organic Mechanisms", note: "Skip unless Tier 1-2 finished" },
  { id: "c3-2", subject: "Chemistry", tier: 3, name: "Ionic Equilibrium", note: "High calculation trap" },
  { id: "c3-3", subject: "Chemistry", tier: 3, name: "Salt Analysis", note: "Last-day NCERT skim" },

  { id: "m1-1", subject: "Maths", tier: 1, name: "3D Geometry & Vectors", note: "Shortest distance, lines, dot/cross" },
  { id: "m1-2", subject: "Maths", tier: 1, name: "Matrices & Determinants", note: "Adjoint, Inverse, Cramer's rule" },
  { id: "m1-3", subject: "Maths", tier: 1, name: "Sequences & Series", note: "AP/GP, AM-GM" },
  { id: "m1-4", subject: "Maths", tier: 1, name: "Definite Integration & Area", note: "King's property, Leibniz, bounds" },
  { id: "m1-5", subject: "Maths", tier: 1, name: "Differential Equations", note: "Linear DE, Separable, Homogeneous" },
  { id: "m2-1", subject: "Maths", tier: 2, name: "Statistics & Probability", note: "Mean/Variance, Bayes theorem" },
  { id: "m2-2", subject: "Maths", tier: 2, name: "Binomial Theorem", note: "General term, Remainder" },
  { id: "m2-3", subject: "Maths", tier: 2, name: "Quadratic & Sets/Relations", note: "Roots, Equivalence relations" },
  { id: "m2-4", subject: "Maths", tier: 2, name: "Limits, Continuity & Diff.", note: "L'Hopital, Standard limits" },
  { id: "m2-5", subject: "Maths", tier: 2, name: "Straight Lines & Circles", note: "Core formulas only" },
  { id: "m3-1", subject: "Maths", tier: 3, name: "Conic Sections", note: "Eccentricity & latus rectum only" },
  { id: "m3-2", subject: "Maths", tier: 3, name: "Complex Numbers", note: "Modulus & argument basics" },
  { id: "m3-3", subject: "Maths", tier: 3, name: "Permutations & Combinations", note: "Basic counting" },
  { id: "m3-4", subject: "Maths", tier: 3, name: "Indefinite Integration & AOD", note: "Lower priority than Definite" },
  { id: "m3-5", subject: "Maths", tier: 3, name: "Trig Equations & ITF", note: "Tool identities only" }
];

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function defaultState() {
  return {
    name: "You",
    room: "JEE27",
    progress: {},
    logs: { [todayKey()]: 0 },
    friend: null,
    demoFriend: false
  };
}

let state = loadState();
let running = false;
let elapsedSec = 0;
let lastTick = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getTodayMinutes() {
  return state.logs[todayKey()] || 0;
}

function addMinutes(mins) {
  const key = todayKey();
  state.logs[key] = (state.logs[key] || 0) + mins;
  saveState();
  renderStats();
  renderFriendBox();
}

function calcPct() {
  const totalChecks = CHAPTERS.length * 2;
  let done = 0;
  for (const ch of CHAPTERS) {
    const p = state.progress[ch.id] || {};
    if (p.rev) done++;
    if (p.pyq) done++;
  }
  return Math.round((done / totalChecks) * 100);
}

function encodeSyncPayload() {
  const payload = {
    name: state.name || "Friend",
    room: state.room || "JEE27",
    pct: calcPct(),
    minsToday: getTodayMinutes(),
    updatedAt: new Date().toISOString()
  };
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}

function parseSyncInput(input) {
  const trimmed = input.trim();
  const hashMatch = trimmed.match(/#sync=([A-Za-z0-9+/=]+)/);
  if (hashMatch) {
    return JSON.parse(decodeURIComponent(escape(atob(hashMatch[1]))));
  }
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }
  return JSON.parse(decodeURIComponent(escape(atob(trimmed))));
}

function loadSyncFromHash() {
  const match = location.hash.match(/#sync=([A-Za-z0-9+/=]+)/);
  if (!match) return;
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(match[1]))));
    state.friend = data;
    state.demoFriend = false;
    saveState();
  } catch {
    // Ignore malformed hash
  }
}

function formatHMS(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function updateCountdown() {
  const diff = new Date(TARGET_ISO).getTime() - Date.now();
  const clamped = Math.max(0, diff);
  const days = Math.floor(clamped / 86400000);
  const hours = Math.floor((clamped % 86400000) / 3600000);
  const mins = Math.floor((clamped % 3600000) / 60000);
  const secs = Math.floor((clamped % 60000) / 1000);

  document.getElementById("cd-days").textContent = String(days);
  document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
  document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
}

function renderStats() {
  const pct = calcPct();
  document.getElementById("overall-pct").textContent = `${pct}%`;
  document.getElementById("overall-bar").style.width = `${pct}%`;

  const subjects = ["Physics", "Chemistry", "Maths"];
  const metricsEl = document.getElementById("subject-metrics");
  metricsEl.innerHTML = subjects.map((sub) => {
    const list = CHAPTERS.filter((c) => c.subject === sub);
    let done = 0;
    for (const ch of list) {
      const p = state.progress[ch.id] || {};
      if (p.rev) done++;
      if (p.pyq) done++;
    }
    const subPct = Math.round((done / (list.length * 2)) * 100);
    return `<div class="metric"><span>${sub}</span><strong>${subPct}%</strong></div>`;
  }).join("");

  const mins = getTodayMinutes();
  document.getElementById("today-logged").textContent = `${mins}m / ${DAILY_GOAL_MIN}m`;
  document.getElementById("goal-bar").style.width = `${Math.min(100, (mins / DAILY_GOAL_MIN) * 100)}%`;
}

function renderFriendBox() {
  const youPct = calcPct();
  const youMins = getTodayMinutes();
  document.getElementById("you-stat").textContent = `${youPct}% • ${youMins}m today`;

  const friend = state.demoFriend
    ? { name: "Demo Partner", pct: Math.min(100, youPct + 8), minsToday: 420 }
    : state.friend;

  document.getElementById("friend-title").textContent = friend?.name || "Friend";
  document.getElementById("friend-stat").textContent = friend
    ? `${friend.pct}% • ${friend.minsToday}m today`
    : "Paste a #sync link or code";
}

function renderChecklist() {
  const q = document.getElementById("search-input").value.trim().toLowerCase();
  const subFilter = document.getElementById("filter-subject").value;
  const tierFilter = document.getElementById("filter-tier").value;
  const container = document.getElementById("checklist-container");

  const filtered = CHAPTERS.filter((c) => {
    if (subFilter !== "ALL" && c.subject !== subFilter) return false;
    if (tierFilter !== "ALL" && String(c.tier) !== tierFilter) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.note.toLowerCase().includes(q)) return false;
    return true;
  });

  const groups = [];
  for (const sub of ["Physics", "Chemistry", "Maths"]) {
    for (const tier of [1, 2, 3]) {
      const items = filtered.filter((c) => c.subject === sub && c.tier === tier);
      if (items.length) groups.push({ title: `${sub} — Tier ${tier}`, items });
    }
  }

  container.innerHTML = groups.map((g) => `
    <div>
      <h3 class="group-title">${g.title}</h3>
      ${g.items.map((ch) => {
        const p = state.progress[ch.id] || {};
        return `
          <div class="chapter-row">
            <div>
              <div class="chapter-name">${ch.name}</div>
              <div class="chapter-note">${ch.note}</div>
            </div>
            <div class="checks">
              <label><input type="checkbox" data-id="${ch.id}" data-field="rev" ${p.rev ? "checked" : ""} /> Rev</label>
              <label><input type="checkbox" data-id="${ch.id}" data-field="pyq" ${p.pyq ? "checked" : ""} /> PYQ</label>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `).join("");
}

function bindEvents() {
  document.getElementById("checklist-container").addEventListener("change", (e) => {
    const el = e.target;
    if (!el.matches("input[type='checkbox']")) return;
    const id = el.dataset.id;
    const field = el.dataset.field;
    state.progress[id] = { ...(state.progress[id] || {}), [field]: el.checked };
    saveState();
    renderStats();
    renderFriendBox();
  });

  for (const id of ["search-input", "filter-subject", "filter-tier"]) {
    document.getElementById(id).addEventListener("input", renderChecklist);
    document.getElementById(id).addEventListener("change", renderChecklist);
  }

  document.getElementById("user-name").value = state.name || "";
  document.getElementById("room-code").value = state.room || "";

  document.getElementById("user-name").addEventListener("input", (e) => {
    state.name = e.target.value.trim() || "You";
    saveState();
  });

  document.getElementById("room-code").addEventListener("input", (e) => {
    state.room = e.target.value.trim() || "JEE27";
    saveState();
  });

  document.getElementById("copy-link").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#sync=${encodeSyncPayload()}`;
    try {
      await navigator.clipboard.writeText(url);
      alert("Share link copied.");
    } catch {
      prompt("Copy your share link:", url);
    }
  });

  document.getElementById("import-sync").addEventListener("click", () => {
    const raw = document.getElementById("sync-input").value;
    if (!raw.trim()) return;
    try {
      state.friend = parseSyncInput(raw);
      state.demoFriend = false;
      saveState();
      renderFriendBox();
    } catch {
      alert("Could not parse that sync link or JSON.");
    }
  });

  document.getElementById("toggle-demo").addEventListener("click", () => {
    state.demoFriend = !state.demoFriend;
    saveState();
    renderFriendBox();
  });

  document.getElementById("timer-toggle").addEventListener("click", (e) => {
    running = !running;
    lastTick = Date.now();
    e.target.textContent = running ? "Pause" : "Start";
  });

  document.getElementById("timer-log").addEventListener("click", () => {
    const mins = Math.round(elapsedSec / 60);
    if (mins > 0) addMinutes(mins);
    elapsedSec = 0;
    document.getElementById("timer-display").textContent = "00:00:00";
    running = false;
    document.getElementById("timer-toggle").textContent = "Start";
  });

  document.getElementById("add-30").addEventListener("click", () => addMinutes(30));
  document.getElementById("add-60").addEventListener("click", () => addMinutes(60));

  document.getElementById("timer-reset").addEventListener("click", () => {
    running = false;
    elapsedSec = 0;
    document.getElementById("timer-display").textContent = "00:00:00";
    document.getElementById("timer-toggle").textContent = "Start";
  });

  document.getElementById("reset-all").addEventListener("click", () => {
    if (!confirm("Reset all local checklist and timer data?")) return;
    state = defaultState();
    saveState();
    renderChecklist();
    renderStats();
    renderFriendBox();
  });

  setInterval(() => {
    updateCountdown();
    if (running) {
      const now = Date.now();
      elapsedSec += Math.floor((now - lastTick) / 1000);
      lastTick = now;
      document.getElementById("timer-display").textContent = formatHMS(elapsedSec);
    }
  }, 1000);
}

loadSyncFromHash();
bindEvents();
updateCountdown();
renderChecklist();
renderStats();
renderFriendBox();