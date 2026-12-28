const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");

class FakeElement {
  constructor(tagName = "div") {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.listeners = {};
    this.dataset = {};
    this.style = {};
    this.attributes = {};
    this.classList = { toggle() {}, add() {}, remove() {} };
    this.value = "";
    this.textContent = "";
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
    this.files = [];
  }

  addEventListener(type, callback) {
    (this.listeners[type] ||= []).push(callback);
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }

  append(...items) {
    this.children.push(...items);
    for (const item of items) {
      if (item instanceof FakeElement) item.parentElement = this;
    }
  }

  replaceChildren(...items) {
    for (const child of this.children) {
      if (child instanceof FakeElement) child.parentElement = null;
    }
    this.children = items;
    for (const item of items) {
      if (item instanceof FakeElement) item.parentElement = this;
    }
  }

  replaceWith(...items) {
    const parent = this.parentElement;
    if (!parent) return;
    const index = parent.children.indexOf(this);
    if (index < 0) return;
    parent.children.splice(index, 1, ...items);
    this.parentElement = null;
    for (const item of items) {
      if (item instanceof FakeElement) item.parentElement = parent;
    }
  }

  querySelectorAll(selector) {
    const matches = (element) => {
      if (selector === "[data-member-uid][data-member-section]") {
        return Boolean(element.dataset.memberUid && element.dataset.memberSection);
      }
      if (selector === ".friend-history[data-history-key]") {
        return (element.className || "").includes("friend-history") && Boolean(element.dataset.historyKey);
      }
      if (selector === "[data-member-status]") return Boolean(element.dataset.memberStatus);
      if (selector === "[data-member-online]") return Boolean(element.dataset.memberOnline);
      return false;
    };
    const found = [];
    const visit = (element) => {
      for (const child of element.children || []) {
        if (child instanceof FakeElement) {
          if (matches(child)) found.push(child);
          visit(child);
        }
      }
    };
    visit(this);
    return found;
  }

  closest(selector) {
    let element = this;
    while (element) {
      if (selector.startsWith(".") && (element.className || "").split(/\s+/).includes(selector.slice(1))) return element;
      element = element.parentElement;
    }
    return null;
  }

  setCustomValidity(message) {
    this.validationMessage = message;
  }

  reportValidity() {}
  reset() {}
  click() {}
  remove() {}
  focus() {}
  select() {}

  fire(type, event = {}) {
    for (const callback of this.listeners[type] || []) {
      callback({ target: this, currentTarget: this, preventDefault() {}, ...event });
    }
  }
}

class FakeInput extends FakeElement {
  constructor() {
    super("input");
  }
}

class FakeFileReader {
  readAsDataURL(file) {
    this.result = file.dataUrl;
    this.onload?.();
  }
}

class FakeAudio {
  constructor(source) {
    this.src = source;
    this.paused = true;
    this.pauseCount = 0;
    this.listeners = {};
    FakeAudio.instances.push(this);
  }

  addEventListener(type, callback) {
    (this.listeners[type] ||= []).push(callback);
  }

  play() {
    this.paused = false;
    FakeAudio.played.push(this.src);
    return Promise.resolve();
  }

  pause() {
    this.paused = true;
    this.pauseCount++;
  }
}
FakeAudio.played = [];
FakeAudio.instances = [];

class FakeMessagePort {
  postMessage(data) {
    this.peer.onmessage?.({ data });
  }

  close() {}
}

class FakeMessageChannel {
  constructor() {
    this.port1 = new FakeMessagePort();
    this.port2 = new FakeMessagePort();
    this.port1.peer = this.port2;
    this.port2.peer = this.port1;
  }
}

function createPlanner({ firebase, storageData, navigator: navigatorMock = {} } = {}) {
  const elements = new Map();
  const storage = new Map(Object.entries(storageData || {}));
  const location = {
    protocol: "file:",
    href: "file:///planner/index.html",
    hash: "",
    origin: "null",
    pathname: "/planner/index.html",
    reloadCount: 0,
    reload() { this.reloadCount++; }
  };
  const document = {
    body: new FakeElement("body"),
    getElementById(id) {
        if (!elements.has(id)) {
          const element = new FakeElement();
          if (id === "collaboration-modal") element.hidden = true;
          elements.set(id, element);
        }
      return elements.get(id);
    },
    createElement(tag) {
      return tag === "input" ? new FakeInput() : new FakeElement(tag);
    },
    createTextNode(text) {
      return { textContent: text };
    }
  };
  const context = {
    document,
    HTMLInputElement: FakeInput,
    FileReader: FakeFileReader,
    Audio: FakeAudio,
    URL,
    URLSearchParams,
    location,
    history: { replaceState() {} },
    navigator: navigatorMock,
    MessageChannel: FakeMessageChannel,
    crypto: webcrypto,
    firebase,
    FIREBASE_CONFIG: firebase ? {
      apiKey: "test-api-key",
      authDomain: "planner.test",
      projectId: "planner-test",
      appId: "test-app"
    } : undefined,
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value)
    },
    setInterval() {},
    setTimeout,
    clearTimeout,
    confirm: () => true,
    console
  };
  context.window = context;
  vm.createContext(context);
  const source = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  vm.runInContext(source, context);
  return {
    elements,
    storage,
    getElement: (id) => document.getElementById(id),
    evaluate: (expression) => vm.runInContext(expression, context)
  };
}

function clickEditChapter(planner, id) {
  const button = { dataset: { editId: id } };
  planner.getElement("checklist-container").fire("click", {
    target: {
      closest(selector) {
        return selector === "button[data-edit-id]" ? button : null;
      }
    }
  });
}

function createFirestoreBackend() {
  const documents = new Map();
  const listeners = new Set();
  let writes = 0;

  function documentSnapshot(path) {
    const value = documents.get(path);
    return { id: path.split("/").at(-1), exists: value !== undefined, data: () => value };
  }

  function collectionSnapshot(path) {
    const prefix = `${path}/`;
    const docs = [];
    for (const [documentPath, data] of documents) {
      if (!documentPath.startsWith(prefix)) continue;
      const remaining = documentPath.slice(prefix.length);
      if (!remaining.includes("/")) docs.push({ id: remaining, data: () => data });
    }
    return { docs };
  }

  function notify(changedPath) {
    for (const listener of listeners) {
      if (listener.type === "document" && listener.path === changedPath) {
        listener.callback(documentSnapshot(listener.path));
      }
      if (listener.type === "collection" && changedPath.startsWith(`${listener.path}/`)) {
        listener.callback(collectionSnapshot(listener.path));
      }
    }
  }

  function applySet(path, data, merge = false) {
    documents.set(path, merge ? { ...(documents.get(path) || {}), ...data } : data);
    writes++;
    notify(path);
  }

  class DocumentReference {
    constructor(path) { this.path = path; }
    collection(name) { return new CollectionReference(`${this.path}/${name}`); }
    get() { return Promise.resolve(documentSnapshot(this.path)); }
    set(data, options = {}) { applySet(this.path, data, options.merge); return Promise.resolve(); }
    delete() { documents.delete(this.path); writes++; notify(this.path); return Promise.resolve(); }
    onSnapshot(callback) {
      const listener = { type: "document", path: this.path, callback };
      listeners.add(listener);
      callback(documentSnapshot(this.path));
      return () => listeners.delete(listener);
    }
  }

  class CollectionReference {
    constructor(path) { this.path = path; }
    doc(id) { return new DocumentReference(`${this.path}/${id}`); }
    get() { return Promise.resolve(collectionSnapshot(this.path)); }
    onSnapshot(callback) {
      const listener = { type: "collection", path: this.path, callback };
      listeners.add(listener);
      callback(collectionSnapshot(this.path));
      return () => listeners.delete(listener);
    }
  }

  const firestore = {
    collection: (name) => new CollectionReference(name),
    async runTransaction(callback) {
      const writesInTransaction = [];
      const transaction = {
        async get(ref) { return documentSnapshot(ref.path); },
        set(ref, data) { writesInTransaction.push(() => applySet(ref.path, data)); },
        update(ref, data) {
          writesInTransaction.push(() => {
            const current = documents.get(ref.path) || {};
            const updated = { ...current, ...data };
            for (const [key, value] of Object.entries(data)) {
              if (value?.kind === "arrayUnion") {
                updated[key] = [...new Set([...(current[key] || []), value.value])];
              } else if (value?.kind === "arrayRemove") {
                updated[key] = (current[key] || []).filter((item) => item !== value.value);
              }
            }
            applySet(ref.path, updated);
          });
        },
        delete(ref) {
          writesInTransaction.push(() => {
            documents.delete(ref.path);
            writes++;
            notify(ref.path);
          });
        }
      };
      const result = await callback(transaction);
      for (const apply of writesInTransaction) apply();
      return result;
    }
  };
  const sdkFirestore = () => firestore;
  sdkFirestore.FieldValue = {
    serverTimestamp: () => ({ toMillis: () => Date.now() }),
    arrayUnion: (value) => ({ kind: "arrayUnion", value }),
    arrayRemove: (value) => ({ kind: "arrayRemove", value })
  };

  function createFirebaseSdk(uid) {
    const authListeners = new Set();
    const auth = {
      currentUser: null,
      onAuthStateChanged(callback) {
        authListeners.add(callback);
        callback(this.currentUser);
        return () => authListeners.delete(callback);
      },
      async signInWithPopup() {
        this.currentUser = { uid, email: `${uid}@example.test` };
        for (const callback of authListeners) callback(this.currentUser);
        return { user: this.currentUser };
      },
      async signOut() {
        this.currentUser = null;
        for (const callback of authListeners) callback(null);
      }
    };
    const app = { auth: () => auth, firestore: () => firestore };
    const firebaseAuth = () => auth;
    firebaseAuth.GoogleAuthProvider = class GoogleAuthProvider {};
    return {
      apps: [],
      auth: firebaseAuth,
      initializeApp() { this.apps.push(app); return app; },
      app: () => app,
      firestore: sdkFirestore
    };
  }

  return { createFirebaseSdk, writes: () => writes, documents };
}

test("daily logs use the India calendar day and reject invalid dates", () => {
  const planner = createPlanner();
  assert.equal(planner.evaluate("todayKey(new Date('2026-12-24T20:00:00Z'))"), "2026-12-25");
  assert.equal(planner.evaluate("normalizeState({examDate:'2027-02-30'}).examDate"), "2027-01-20");
  assert.equal(planner.evaluate("normalizeState({room:'JEE27'}).roomId"), "");
});

test("quick logs use the selected subject and reset clears an active timer", () => {
  const planner = createPlanner();
  const { elements, evaluate } = planner;
  elements.get("timer-subject").value = "Maths";
  elements.get("timer-subject").fire("change");
  elements.get("add-30").fire("click");
  assert.equal(evaluate("getTodayMinutes()"), 30);
  assert.equal(evaluate("getTodayLog().subjects.Maths"), 30);

  elements.get("timer-toggle").fire("click");
  assert.equal(evaluate("Boolean(state.timer.startedAt)"), true);
  elements.get("reset-all").fire("click");
  assert.equal(evaluate("state.timer.startedAt === null && state.timer.elapsedMs === 0"), true);
  assert.equal(elements.get("timer-toggle").textContent, "Start");
});

test("daily goal input is in hours while study logs remain minute-accurate", () => {
  const planner = createPlanner();
  planner.getElement("daily-goal").value = "7.5";
  planner.getElement("daily-goal").fire("change");
  assert.equal(planner.evaluate("state.dailyGoalMinutes"), 450);
  assert.equal(planner.getElement("daily-goal").value, "7.5");
});

test("daily reset supports any minute of the day in India Standard Time", () => {
  const planner = createPlanner();
  const input = planner.getElement("day-start-time");
  input.value = "09:15";
  input.fire("change");
  assert.equal(planner.evaluate("state.dayStartTime"), "09:15");
  assert.equal(
    planner.evaluate('todayKey(new Date("2026-12-28T03:44:00Z"))'),
    "2026-12-27"
  );
  assert.equal(
    planner.evaluate('todayKey(new Date("2026-12-28T03:45:00Z"))'),
    "2026-12-28"
  );
  const legacy = createPlanner({
    storageData: { jee2027_tracker_v2: JSON.stringify({ dayStartHour: 6, logs: {} }) }
  });
  assert.equal(legacy.evaluate("state.dayStartTime"), "06:00");
});

test("weekly summary graph and table use per-subject data and hour totals", () => {
  const planner = createPlanner();
  planner.evaluate(`state.logs[todayKey()] = {
    total: 120,
    subjects: { Physics: 60, Chemistry: 30, Maths: 30 },
    goalMinutes: 360
  }; renderWeekChart()`);
  assert.equal(planner.getElement("weekly-total").textContent, "2h this week");
  assert.equal(planner.getElement("week-chart").children.length, 7);
  const today = planner.getElement("week-table-body").children.at(-1);
  assert.deepEqual(today.children.slice(1).map((cell) => cell.textContent), [
    "1.0h", "0.5h", "0.5h", "2.0h / 6.0h"
  ]);
});

test("checklist totals and subject counts follow added and removed chapters", async () => {
  const planner = createPlanner();
  assert.equal(planner.getElement("overall-count").textContent, "0 / 46 chapters");
  planner.getElement("chapter-name").value = "Custom practice";
  planner.getElement("chapter-subject").value = "Physics";
  planner.getElement("chapter-tier").value = "2";
  planner.getElement("chapter-form").fire("submit");

  assert.equal(planner.getElement("overall-count").textContent, "0 / 47 chapters");
  assert.equal(planner.getElement("subject-metrics").children[0].children[1].textContent, "0 / 18 chapters");

  await planner.evaluate("removeChapter(state.customChapters[0].id)");
  assert.equal(planner.getElement("overall-count").textContent, "0 / 46 chapters");
  assert.equal(planner.getElement("subject-metrics").children[0].children[1].textContent, "0 / 17 chapters");
});

test("built-in chapters can be edited with optional checklist tasks saved to the account", () => {
  const planner = createPlanner();
  clickEditChapter(planner, "p1-1");
  assert.equal(planner.getElement("chapter-editor-modal").hidden, false);
  planner.getElement("chapter-editor-name").value = "Electricity practice";
  planner.getElement("chapter-editor-subject").value = "Chemistry";
  planner.getElement("chapter-editor-tier").value = "2";
  planner.getElement("chapter-editor-rev-label").value = "Revision";
  planner.getElement("chapter-editor-pyq-label").value = "Past papers";
  planner.getElement("chapter-editor-note").value = "Focus on circuits";
  planner.getElement("chapter-editor-tasks").value = "Module questions\nFormula review";
  planner.getElement("chapter-editor-form").fire("submit");

  assert.equal(planner.evaluate('getChapters().find((chapter) => chapter.id === "p1-1").name'), "Electricity practice");
  assert.equal(planner.evaluate('getChapters().find((chapter) => chapter.id === "p1-1").subject'), "Chemistry");
  assert.equal(planner.getElement("overall-count").textContent, "0 / 46 chapters");
  const taskId = planner.evaluate('state.chapterOverrides["p1-1"].tasks[0].id');
  const taskCheckbox = new FakeInput();
  taskCheckbox.type = "checkbox";
  taskCheckbox.dataset = { id: "p1-1", field: "task", taskId };
  taskCheckbox.checked = true;
  planner.getElement("checklist-container").fire("change", { target: taskCheckbox });
  assert.equal(planner.getElement("overall-count").textContent, "0 / 46 chapters");
  for (const field of ["rev", "pyq"]) {
    const checkbox = new FakeInput();
    checkbox.type = "checkbox";
    checkbox.dataset = { id: "p1-1", field };
    checkbox.checked = true;
    planner.getElement("checklist-container").fire("change", { target: checkbox });
  }
  const secondTaskId = planner.evaluate('state.chapterOverrides["p1-1"].tasks[1].id');
  const secondTask = new FakeInput();
  secondTask.type = "checkbox";
  secondTask.dataset = { id: "p1-1", field: "task", taskId: secondTaskId };
  secondTask.checked = true;
  planner.getElement("checklist-container").fire("change", { target: secondTask });
  assert.equal(planner.getElement("overall-count").textContent, "1 / 46 chapters");

  const restored = createPlanner({
    storageData: { jee2027_tracker_v2: planner.storage.get("jee2027_tracker_v2") }
  });
  assert.equal(restored.evaluate('state.progress["p1-1"].tasks["' + taskId + '"]'), true);
  assert.equal(restored.evaluate('state.chapterOverrides["p1-1"].revLabel'), "Revision");
});

test("all-time history keeps every study day and mock across state reloads", () => {
  const planner = createPlanner();
  planner.evaluate(`for (let index = 0; index < 60; index++) {
    const date = addDays("2026-01-01", index);
    state.logs[date] = {
      total: 90,
      subjects: { Physics: 30, Chemistry: 30, Maths: 30 },
      goalMinutes: 360
    };
    state.mocks.push({
      date, score: 120, total: 300, correct: 35, incorrect: 10, note: "Review"
    });
  }
  saveState(); renderAllTimeHistory()`);

  const savedDayCount = planner.evaluate("Object.keys(state.logs).length");
  assert.equal(planner.getElement("all-study-history").children.length, savedDayCount);
  assert.equal(planner.getElement("all-mock-history").children.length, 60);
  planner.getElement("history-modal").hidden = true;
  planner.getElement("open-all-history").fire("click");
  assert.equal(planner.getElement("history-modal").hidden, false);
  const restored = createPlanner({
    storageData: { jee2027_tracker_v2: planner.storage.get("jee2027_tracker_v2") }
  });
  assert.equal(restored.evaluate("state.mocks.length"), 60);
  assert.equal(restored.evaluate("Object.keys(state.logs).length"), savedDayCount);
  assert.equal(restored.getElement("all-mock-history").children.length, 60);
});

test("calendar rollover creates a new daily goal record without replacing history", () => {
  const planner = createPlanner();
  planner.evaluate(`const yesterday = addDays(todayKey(), -1);
    state.logs[yesterday] = {
      total: 75,
      subjects: { Physics: 75, Chemistry: 0, Maths: 0 },
      goalMinutes: 300
    };
    lastPlannerDate = yesterday;
    refreshForCalendarDay()`);

  assert.equal(planner.evaluate("state.logs[addDays(todayKey(), -1)].total"), 75);
  assert.equal(planner.evaluate("state.logs[todayKey()].goalMinutes"), 360);
  assert.equal(planner.evaluate("Object.keys(state.logs).length"), 2);
});

test("a complete chapter gets a target-capped revision date and separate second-revision mark", () => {
  const planner = createPlanner();
  planner.evaluate("state.examDate = addDays(todayKey(), 3)");
  const checklist = planner.elements.get("checklist-container");
  const checkbox = new FakeInput();
  checkbox.type = "checkbox";
  checkbox.dataset = { id: "p1-1", field: "rev" };
  checkbox.checked = true;
  checklist.fire("change", { target: checkbox });
  assert.equal(planner.evaluate("state.reviewDue['p1-1']"), undefined);
  const pyq = new FakeInput();
  pyq.type = "checkbox";
  pyq.dataset = { id: "p1-1", field: "pyq" };
  pyq.checked = true;
  checklist.fire("change", { target: pyq });
  assert.equal(
    planner.evaluate("state.reviewDue['p1-1']"),
    planner.evaluate("state.examDate")
  );
  const beforeSecondRevision = planner.getElement("overall-count").textContent;
  const secondRevision = new FakeInput();
  secondRevision.type = "checkbox";
  secondRevision.dataset = { id: "p1-1", field: "secondRev" };
  secondRevision.checked = true;
  checklist.fire("change", { target: secondRevision });
  assert.equal(planner.evaluate("state.progress['p1-1'].secondRev"), true);
  assert.equal(planner.getElement("overall-count").textContent, beforeSecondRevision);
  const pyqCount = new FakeInput();
  pyqCount.type = "number";
  pyqCount.dataset = { id: "p1-1", field: "pyqCount" };
  pyqCount.value = "12";
  checklist.fire("change", { target: pyqCount });
  assert.equal(planner.evaluate("totalPyqsAttempted()"), 12);
});

test("mock log stores score, optional accuracy counts, and reflection", () => {
  const planner = createPlanner();
  const { getElement, evaluate } = planner;
  getElement("mock-date").value = evaluate("todayKey()");
  getElement("mock-score").value = "142";
  getElement("mock-total").value = "300";
  getElement("mock-correct").value = "40";
  getElement("mock-incorrect").value = "20";
  getElement("mock-note").value = "Review sign errors";
  getElement("mock-form").fire("submit");
  assert.equal(evaluate("state.mocks[0].score"), 142);
  assert.equal(evaluate("state.mocks[0].correct"), 40);
  assert.equal(evaluate("state.mocks[0].note"), "Review sign errors");
});

test("Google account migration restores progress on another device without leaking it to another account", async () => {
  const backend = createFirestoreBackend();
  const legacyState = JSON.stringify({
    progress: { "p1-1": { rev: true, pyq: true, pyqCount: 8 } },
    logs: {}
  });
  const first = createPlanner({
    firebase: backend.createFirebaseSdk("account-one"),
    storageData: { jee2027_tracker_v2: legacyState }
  });
  first.getElement("google-sign-in").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(backend.documents.get("userData/account-one").state.progress["p1-1"].pyqCount, 8);

  const second = createPlanner({ firebase: backend.createFirebaseSdk("account-one") });
  second.getElement("google-sign-in").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(second.evaluate("state.progress['p1-1'].rev"), true);

  const otherAccount = createPlanner({
    firebase: backend.createFirebaseSdk("account-two"),
    storageData: Object.fromEntries(first.storage)
  });
  otherAccount.getElement("google-sign-in").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(otherAccount.evaluate("state.progress['p1-1']"), undefined);
});

test("one friend creates a Firestore room and checklist changes sync to the other", async () => {
  const backend = createFirestoreBackend();
  const owner = createPlanner({ firebase: backend.createFirebaseSdk("owner-uid") });
  owner.evaluate(`state.chapterOverrides["p1-1"] = {
    id: "p1-1",
    subject: "Physics",
    tier: 1,
    name: "Seeded room chapter",
    note: "Shared setup",
    revLabel: "Rev",
    pyqLabel: "PYQ",
    tasks: []
  }; saveState()`);
  owner.getElement("create-room").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 400));
  const roomCode = owner.evaluate("activeRoom");
  assert.match(roomCode, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(owner.getElement("connection-status").textContent, "Live room synced");

  const friend = createPlanner({ firebase: backend.createFirebaseSdk("friend-uid") });
  friend.getElement("room-code").value = roomCode;
  friend.getElement("join-room").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 400));
  assert.equal(backend.documents.get(`studyRooms/${roomCode}`).memberUids.length, 2);
  assert.ok(friend.evaluate("roomMembers['owner-uid']"));
  assert.ok(owner.evaluate("roomMembers['friend-uid']"));
  assert.equal(
    friend.evaluate('getChapters().find((chapter) => chapter.id === "p1-1").name'),
    "Seeded room chapter"
  );

  clickEditChapter(owner, "p1-1");
  owner.getElement("chapter-editor-name").value = "Electricity — shared edit";
  owner.getElement("chapter-editor-tier").value = "2";
  owner.getElement("chapter-editor-tasks").value = "Module questions";
  owner.getElement("chapter-editor-form").fire("submit");
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(
    friend.evaluate('getChapters().find((chapter) => chapter.id === "p1-1").name'),
    "Electricity — shared edit"
  );
  const sharedTaskId = owner.evaluate('state.chapterOverrides["p1-1"].tasks[0].id');
  assert.equal(friend.evaluate('getChapters().find((chapter) => chapter.id === "p1-1").tasks[0].id'), sharedTaskId);

  owner.getElement("chapter-name").value = "Custom vectors practice";
  owner.getElement("chapter-subject").value = "Physics";
  owner.getElement("chapter-tier").value = "2";
  owner.getElement("chapter-note").value = "Extra problem set";
  owner.getElement("chapter-form").fire("submit");
  await new Promise((resolve) => setTimeout(resolve, 20));
  const customChapterId = owner.evaluate("state.customChapters[0].id");
  assert.equal(friend.evaluate("state.customChapters[0].name"), "Custom vectors practice");

  clickEditChapter(owner, customChapterId);
  owner.getElement("chapter-editor-note").value = "Updated shared note";
  owner.getElement("chapter-editor-tasks").value = "Module questions";
  owner.getElement("chapter-editor-form").fire("submit");
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(friend.evaluate("state.customChapters[0].note"), "Updated shared note");
  assert.equal(friend.evaluate("state.customChapters[0].tasks[0].label"), "Module questions");

  await owner.evaluate(`removeChapter("${customChapterId}")`);
  assert.equal(friend.evaluate("state.customChapters.length"), 0);

  const checkbox = new FakeInput();
  checkbox.type = "checkbox";
  checkbox.dataset = { id: "p1-1", field: "rev" };
  checkbox.checked = true;
  owner.getElement("checklist-container").fire("change", { target: checkbox });
  const taskCheckbox = new FakeInput();
  taskCheckbox.type = "checkbox";
  taskCheckbox.dataset = { id: "p1-1", field: "task", taskId: sharedTaskId };
  taskCheckbox.checked = true;
  owner.getElement("checklist-container").fire("change", { target: taskCheckbox });
  await new Promise((resolve) => setTimeout(resolve, 220));
  const friendView = friend.evaluate("roomMembers['owner-uid'].chapterProgress.find(chapter => chapter.id === 'p1-1')");
  assert.equal(friendView.rev, true);
  assert.equal(friendView.tasksDone[sharedTaskId], true);
  assert.equal(friend.evaluate(`state.progress["p1-1"]?.tasks?.["${sharedTaskId}"]`), undefined);

  await owner.evaluate(`sendRoomPost("note", "Review vectors together")`);
  await owner.evaluate(`sendRoomPost("chat", "Ready for the study session?")`);
  const optionFields = owner.getElement("poll-options-inputs");
  optionFields.children[0].children.find((child) => child.tagName === "INPUT").value = "Vectors";
  optionFields.children[1].children.find((child) => child.tagName === "INPUT").value = "Mechanics";
  owner.getElement("add-poll-option").fire("click");
  optionFields.children[2].children.find((child) => child.tagName === "INPUT").value = "Calculus";
  owner.getElement("poll-question").value = "Which topic next?";
  owner.getElement("poll-mode").value = "multiple";
  owner.getElement("poll-priority").value = "high";
  owner.getElement("poll-form").fire("submit");
  await new Promise((resolve) => setTimeout(resolve, 20));
  const poll = owner.evaluate("collaborationPosts.find((post) => post.type === 'poll')");
  assert.equal(poll.text, "Which topic next?");
  assert.equal(poll.mode, "multiple");
  assert.equal(poll.priority, "high");
  assert.equal(poll.options.length, 3);
  await owner.evaluate(`voteInPoll("${poll.id}", ["Vectors", "Mechanics"])`);
  assert.equal(
    Array.from(backend.documents.get(`studyRooms/${roomCode}/posts/${poll.id}`).votes["owner-uid"]).join(","),
    "Vectors,Mechanics"
  );
  await owner.evaluate(`deletePoll("${poll.id}")`);
  assert.equal(backend.documents.has(`studyRooms/${roomCode}/posts/${poll.id}`), false);
  await owner.evaluate(`sendRoomPost("poll", "Clear this poll?", ["Yes", "No"])`);
  await owner.evaluate("clearPastWeekPolls()");
  assert.equal(
    owner.evaluate("collaborationPosts.some((post) => post.type === 'poll')"),
    false
  );
  owner.getElement("open-friends").fire("click");
  assert.equal(owner.getElement("friends-modal").hidden, false);
});

test("room unread indicators clear when the matching chat or poll feed is viewed", async () => {
  const backend = createFirestoreBackend();
  const owner = createPlanner({ firebase: backend.createFirebaseSdk("unread-owner") });
  owner.getElement("create-room").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 220));
  const roomCode = owner.evaluate("activeRoom");
  const friend = createPlanner({ firebase: backend.createFirebaseSdk("unread-friend") });
  await friend.evaluate(`connectRoom("${roomCode}")`);
  await owner.evaluate('sendRoomPost("chat", "New study message")');
  await owner.evaluate('sendRoomPost("poll", "New practice poll", ["Vectors", "Mechanics"])');

  assert.equal(friend.getElement("friend-notification").hidden, false);
  assert.equal(friend.getElement("room-post-notification").hidden, false);
  friend.getElement("open-notes").fire("click");
  assert.equal(friend.getElement("chat-notification").hidden, true);
  assert.equal(friend.getElement("poll-notification").hidden, false);
  assert.equal(friend.getElement("room-post-notification").hidden, false);

  friend.getElement("collab-tab-poll").fire("click");
  assert.equal(friend.getElement("poll-notification").hidden, true);
  assert.equal(friend.getElement("friend-notification").hidden, true);
  assert.equal(friend.getElement("room-post-notification").hidden, true);
  assert.equal(
    JSON.parse(friend.storage.get("jee2027_tracker_v2")).readPostIds.length,
    2
  );
});

test("friends rooms support five invited friends and block additional members", async () => {
  const backend = createFirestoreBackend();
  const owner = createPlanner({ firebase: backend.createFirebaseSdk("room-owner") });
  owner.getElement("create-room").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 220));
  const roomCode = owner.evaluate("activeRoom");

  for (let index = 1; index <= 5; index++) {
    const friend = createPlanner({ firebase: backend.createFirebaseSdk(`room-friend-${index}`) });
    await friend.evaluate(`connectRoom("${roomCode}")`);
  }
  await new Promise((resolve) => setTimeout(resolve, 220));
  assert.equal(backend.documents.get(`studyRooms/${roomCode}`).memberUids.length, 6);
  assert.equal(owner.getElement("members-list").children.length, 6);

  const extraFriend = createPlanner({ firebase: backend.createFirebaseSdk("room-friend-extra") });
  await extraFriend.evaluate(`connectRoom("${roomCode}")`);
  assert.match(extraFriend.getElement("connection-status").textContent, /six members/);
  assert.equal(backend.documents.get(`studyRooms/${roomCode}`).memberUids.length, 6);
});

test("focus targets are private per-member checklists but visible to friends; timer presence syncs", async () => {
  const backend = createFirestoreBackend();
  const owner = createPlanner({ firebase: backend.createFirebaseSdk("focus-owner") });
  owner.getElement("create-room").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 220));
  const roomCode = owner.evaluate("activeRoom");
  const friend = createPlanner({ firebase: backend.createFirebaseSdk("focus-friend") });
  await friend.evaluate(`connectRoom("${roomCode}")`);
  owner.evaluate(`state.mocks.push({
    date: "2026-12-27",
    score: 180,
    total: 300,
    correct: null,
    incorrect: null,
    note: "Review mechanics"
  }); publishRoomState()`);
  await new Promise((resolve) => setTimeout(resolve, 220));

  owner.getElement("open-friends").fire("click");
  assert.equal(owner.getElement("friends-modal").hidden, false);
  const memberList = owner.getElement("members-list");
  const findSection = (uid, section) => memberList.querySelectorAll("[data-member-uid][data-member-section]")
    .find((details) => details.dataset.memberUid === uid && details.dataset.memberSection === section);
  let studyHistory = findSection("focus-owner", "study-history");
  assert.ok(studyHistory);
  assert.equal(studyHistory.children[1].children.length, 0);
  studyHistory.open = true;
  studyHistory.fire("toggle");
  const historyScroller = studyHistory.querySelectorAll(".friend-history[data-history-key]")[0];
  historyScroller.scrollTop = 42;
  const originalCard = memberList.children.find((child) => child.dataset.memberCardUid === "focus-owner");
  owner.evaluate("publishRoomHeartbeat()");
  assert.equal(memberList.children.find((child) => child.dataset.memberCardUid === "focus-owner"), originalCard);

  owner.getElement("focus-target-chapter").value = "p1-1";
  owner.getElement("add-focus-target").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 220));
  studyHistory = findSection("focus-owner", "study-history");
  assert.equal(studyHistory.open, true);
  assert.equal(studyHistory.querySelectorAll(".friend-history[data-history-key]")[0].scrollTop, 42);
  const ownTarget = backend.documents.get(`studyRooms/${roomCode}/members/focus-owner`).focusTargets[0];
  assert.equal(ownTarget.text, "Current Electricity");
  assert.equal(friend.evaluate("roomMembers['focus-owner'].focusTargets[0].completed"), false);
  assert.equal(friend.evaluate("roomMembers['focus-owner'].mockHistory[0].note"), "Review mechanics");

  const checkbox = new FakeInput();
  checkbox.type = "checkbox";
  checkbox.dataset = { focusTarget: ownTarget.id };
  checkbox.checked = true;
  owner.getElement("my-focus-targets").fire("change", { target: checkbox });
  await new Promise((resolve) => setTimeout(resolve, 220));
  assert.equal(friend.evaluate("roomMembers['focus-owner'].focusTargets[0].completed"), true);
  assert.equal(friend.evaluate("state.focusTargets.length"), 0);

  owner.getElement("timer-toggle").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 220));
  assert.equal(friend.evaluate("roomMembers['focus-owner'].isStudying"), true);
  owner.getElement("timer-toggle").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 220));
  assert.equal(friend.evaluate("roomMembers['focus-owner'].isStudying"), false);

  friend.getElement("focus-target-custom").value = "Review weak points";
  friend.getElement("add-focus-target").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 220));
  const friendTarget = friend.evaluate("state.focusTargets[0].text");
  await friend.evaluate("leaveRoom()");
  assert.equal(backend.documents.get(`studyRooms/${roomCode}/members/focus-friend`).focusTargets[0].text, friendTarget);
  assert.equal(owner.evaluate("roomMemberUids.includes('focus-friend')"), false);
  await friend.evaluate(`connectRoom("${roomCode}")`);
  assert.equal(friend.evaluate("state.focusTargets[0].text"), friendTarget);
  await new Promise((resolve) => setTimeout(resolve, 220));
  assert.equal(owner.evaluate("roomMemberUids.includes('focus-friend')"), true);
});

test("profile audio is size-limited, shared in the room, and playable from a friend's profile", async () => {
  FakeAudio.played.length = 0;
  FakeAudio.instances.length = 0;
  const backend = createFirestoreBackend();
  const owner = createPlanner({ firebase: backend.createFirebaseSdk("audio-owner") });
  owner.getElement("create-room").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 220));
  const roomCode = owner.evaluate("activeRoom");
  const friend = createPlanner({ firebase: backend.createFirebaseSdk("audio-friend") });
  await friend.evaluate(`connectRoom("${roomCode}")`);
  owner.getElement("open-settings").fire("click");

  const input = owner.getElement("profile-audio-file-1");
  input.files = [{ name: "wrong.txt", type: "text/plain", size: 16, dataUrl: "data:text/plain;base64,dGVzdA==" }];
  input.fire("change");
  assert.match(owner.getElement("profile-audio-message").textContent, /Choose an MP3/);
  assert.equal(backend.documents.has(`studyRooms/${roomCode}/members/audio-owner/profileAudio/1`), false);
  const encodedAudio = `data:audio/mpeg;base64,${"A".repeat(682668)}`;
  input.files = [{
    name: "too-large.mp3",
    type: "audio/mpeg",
    size: 500 * 1024 + 1,
    dataUrl: "data:audio/mpeg;base64,SGVsbG8="
  }];
  input.fire("change");
  assert.match(owner.getElement("profile-audio-message").textContent, /500 KB/);
  assert.equal(backend.documents.has(`studyRooms/${roomCode}/members/audio-owner/profileAudio/1`), false);

  input.files = [{
    name: "Focus clip.mp3",
    type: "audio/mpeg",
    size: 500 * 1024,
    dataUrl: encodedAudio
  }];
  input.fire("change");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(
    backend.documents.get(`studyRooms/${roomCode}/members/audio-owner/profileAudio/1`).name,
    "Focus clip.mp3"
  );
  assert.equal(friend.evaluate("roomProfileAudio['audio-owner']['1'].name"), "Focus clip.mp3");
  const mp4Input = owner.getElement("profile-audio-file-2");
  mp4Input.files = [{
    name: "Motivation.mp4",
    type: "video/mp4",
    size: 300 * 1024,
    dataUrl: "data:video/mp4;base64,SGVsbG8="
  }];
  mp4Input.fire("change");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(friend.evaluate("roomProfileAudio['audio-owner']['2'].name"), "Motivation.mp4");

  const findElement = (element, predicate) => {
    if (predicate(element)) return element;
    for (const child of element.children || []) {
      if (child instanceof FakeElement) {
        const found = findElement(child, predicate);
        if (found) return found;
      }
    }
    return null;
  };
  const avatarButton = findElement(
    friend.getElement("members-list"),
    (element) => element.dataset.profileAudioAvatar === "audio-owner"
  );
  assert.ok(avatarButton);
  avatarButton.fire("click");
  await Promise.resolve();
  assert.equal(FakeAudio.played.length, 1);
  assert.equal(FakeAudio.played[0].length, encodedAudio.length);
  assert.equal(FakeAudio.played[0].slice(-24), encodedAudio.slice(-24));
  assert.equal(FakeAudio.instances[0].paused, false);
  avatarButton.fire("click");
  assert.equal(FakeAudio.instances[0].paused, true);
  assert.equal(FakeAudio.instances[0].pauseCount, 1);

  const mp4Button = findElement(
    friend.getElement("members-list"),
    (element) => element.dataset.profileAudioPlay === "audio-owner:2"
  );
  assert.ok(mp4Button);
  mp4Button.fire("click");
  await Promise.resolve();
  assert.equal(FakeAudio.played.length, 2);
  assert.equal(FakeAudio.played[1], "data:video/mp4;base64,SGVsbG8=");
  assert.equal(FakeAudio.instances[1].paused, false);
  mp4Button.fire("click");
  assert.equal(FakeAudio.instances[1].paused, true);

  owner.getElement("profile-audio-remove-1").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(backend.documents.has(`studyRooms/${roomCode}/members/audio-owner/profileAudio/1`), false);
  assert.ok(findElement(friend.getElement("members-list"), (element) => element.dataset.profileAudioAvatar === "audio-owner"));
  owner.getElement("profile-audio-remove-2").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(backend.documents.has(`studyRooms/${roomCode}/members/audio-owner/profileAudio/2`), false);
  assert.equal(
    findElement(friend.getElement("members-list"), (element) => element.dataset.profileAudioAvatar === "audio-owner"),
    null
  );
});

test("sync app update refreshes app assets even when the service worker script is unchanged", async () => {
  let updateChecks = 0;
  const worker = {
    postMessage(message, ports) {
      if (message === "CHECK_FOR_UPDATES") {
        updateChecks++;
        ports[0].postMessage({ ok: true, changed: true });
      }
    }
  };
  const registration = {
    active: worker,
    waiting: null,
    installing: null,
    async update() {}
  };
  const serviceWorker = {
    controller: worker,
    async getRegistration() { return registration; },
    async register() { return registration; },
    addEventListener() {},
    removeEventListener() {}
  };
  const planner = createPlanner({ navigator: { serviceWorker } });

  await planner.evaluate("checkForAppUpdate()");

  assert.equal(updateChecks, 1);
  assert.equal(planner.evaluate("location.reloadCount"), 1);
  assert.match(planner.getElement("update-status").textContent, /Latest app files found/);
  assert.equal(planner.getElement("sync-update").disabled, false);
});

test("service worker re-fetches and caches current app files on update request", async () => {
  const handlers = {};
  const cachedResponses = new Map();
  const cache = {
    async match(url) { return cachedResponses.get(String(url)); },
    async put(url, response) { cachedResponses.set(String(url), response); }
  };
  const caches = {
    async open() { return cache; },
    async keys() { return ["jee-planner-v5", "jee-planner-v6"]; },
    async delete() { return true; }
  };
  const self = {
    registration: { scope: "https://planner.test/" },
    location: { origin: "https://planner.test" },
    clients: { async claim() {} },
    skipWaiting() {},
    addEventListener(type, callback) { handlers[type] = callback; }
  };
  let deployedRevision = "first";
  const workerFetch = async (url, options) => {
    assert.equal(options.cache, "no-store");
    return new Response(`${deployedRevision}:${url}`, { status: 200 });
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8"), {
    self,
    caches,
    fetch: workerFetch,
    URL,
    Response,
    Promise
  });

  const installEvent = { waitUntil(promise) { this.promise = promise; } };
  handlers.install(installEvent);
  await installEvent.promise;
  assert.ok(cachedResponses.size > 0);

  deployedRevision = "latest";
  const channel = new FakeMessageChannel();
  let updateResult;
  channel.port1.onmessage = ({ data }) => { updateResult = data; };
  const messageEvent = {
    data: "CHECK_FOR_UPDATES",
    ports: [channel.port2],
    waitUntil(promise) { this.promise = promise; }
  };
  handlers.message(messageEvent);
  await messageEvent.promise;

  assert.equal(updateResult?.ok, true);
  assert.equal(updateResult?.changed, true);
  assert.match(await cachedResponses.values().next().value.text(), /^latest:/);
});

test("old settings chapter targets migrate into the new focus target list and avatars use illustrations", () => {
  const planner = createPlanner({
    storageData: {
      jee2027_tracker_v2: JSON.stringify({ targetChapterIds: ["p1-1"] })
    }
  });
  assert.equal(planner.evaluate("state.focusTargets[0].text"), "Current Electricity");
  assert.equal(planner.evaluate("state.focusTargets[0].completed"), false);
  planner.evaluate("renderSettings()");
  assert.match(planner.getElement("profile-avatar-preview").children[0].src, /avatars\/aurora\.svg$/);
});
