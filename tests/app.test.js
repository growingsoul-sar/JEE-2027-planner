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
    this.classList = { toggle() {} };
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
  }

  replaceChildren(...items) {
    this.children = items;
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
      callback({ target: this, preventDefault() {}, ...event });
    }
  }
}

class FakeInput extends FakeElement {
  constructor() {
    super("input");
  }
}

function createPlanner({ firebase } = {}) {
  const elements = new Map();
  const storage = new Map();
  const document = {
    body: new FakeElement("body"),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new FakeElement());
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
    URL,
    URLSearchParams,
    location: {
      protocol: "file:",
      href: "file:///planner/index.html",
      hash: "",
      origin: "null",
      pathname: "/planner/index.html"
    },
    history: { replaceState() {} },
    navigator: {},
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
    getElement: (id) => document.getElementById(id),
    evaluate: (expression) => vm.runInContext(expression, context)
  };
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
    const auth = {
      currentUser: null,
      onAuthStateChanged(callback) { callback(this.currentUser); return () => {}; },
      async signInAnonymously() {
        this.currentUser = { uid };
        return { user: this.currentUser };
      }
    };
    const app = { auth: () => auth, firestore: () => firestore };
    return {
      apps: [],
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

test("completing a revision schedules a seven-day reminder", () => {
  const planner = createPlanner();
  const checklist = planner.elements.get("checklist-container");
  const checkbox = new FakeInput();
  checkbox.type = "checkbox";
  checkbox.dataset = { id: "p1-1", field: "rev" };
  checkbox.checked = true;
  checklist.fire("change", { target: checkbox });
  assert.equal(
    planner.evaluate("state.reviewDue['p1-1']"),
    planner.evaluate("addDays(todayKey(), 7)")
  );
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

test("one friend creates a Firestore room and checklist changes sync to the other", async () => {
  const backend = createFirestoreBackend();
  const owner = createPlanner({ firebase: backend.createFirebaseSdk("owner-uid") });
  owner.getElement("create-room").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 250));
  const roomCode = owner.evaluate("activeRoom");
  assert.match(roomCode, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(owner.getElement("connection-status").textContent, "Live room synced");

  const friend = createPlanner({ firebase: backend.createFirebaseSdk("friend-uid") });
  friend.getElement("room-code").value = roomCode;
  friend.getElement("join-room").fire("click");
  await new Promise((resolve) => setTimeout(resolve, 250));
  assert.equal(backend.documents.get(`studyRooms/${roomCode}`).memberUids.length, 2);
  assert.ok(friend.evaluate("roomMembers['owner-uid']"));
  assert.ok(owner.evaluate("roomMembers['friend-uid']"));

  owner.getElement("chapter-name").value = "Custom vectors practice";
  owner.getElement("chapter-subject").value = "Physics";
  owner.getElement("chapter-tier").value = "2";
  owner.getElement("chapter-note").value = "Extra problem set";
  owner.getElement("chapter-form").fire("submit");
  await new Promise((resolve) => setTimeout(resolve, 20));
  const customChapterId = owner.evaluate("state.customChapters[0].id");
  assert.equal(friend.evaluate("state.customChapters[0].name"), "Custom vectors practice");

  await owner.evaluate(`removeChapter("${customChapterId}")`);
  assert.equal(friend.evaluate("state.customChapters.length"), 0);

  const checkbox = new FakeInput();
  checkbox.type = "checkbox";
  checkbox.dataset = { id: "p1-1", field: "rev" };
  checkbox.checked = true;
  owner.getElement("checklist-container").fire("change", { target: checkbox });
  await new Promise((resolve) => setTimeout(resolve, 220));
  const friendView = friend.evaluate("roomMembers['owner-uid'].chapterProgress.find(chapter => chapter.id === 'p1-1')");
  assert.equal(friendView.rev, true);
});
