/* CKSC — ชั้นข้อมูลกลาง (Firebase) ใช้ร่วมกันทั้งหน้าบ้านและหลังบ้าน
   - หน้าบ้าน: ดึงข้อมูลที่เผยแพร่จาก Firestore ลง localStorage (แคช) แล้วรีโหลดครั้งเดียว
   - ฟอร์มข้อเสนอแนะ: ส่งเข้า Firestore
   - หลังบ้าน: window.CKSC_DB ให้ login / pushAll / pullAdminToLocal / pullPublicToLocal */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot, collection, addDoc, getDocs, deleteDoc, query, orderBy }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";
import { getMessaging, getToken }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";
import { getFunctions, httpsCallable }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const KEYS = {
  news: "cksc_news_v1",
  activities: "cksc_activities_v1",
  calendarEvents: "chakkham_calendar_events",
  settings: "cksc_settings_v1",
  feedback: "cksc_feedback_v1"
};
const DOCS = ["news", "activities", "calendarEvents", "settings"];
const ref = n => doc(db, "site", n);
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const isDraft = x => x && x.status === "draft";
const LIMIT = 900000; // Firestore จำกัด ~1MB ต่อเอกสาร

const ready = new Promise(res => { const un = onAuthStateChanged(auth, () => { un(); res(); }); });

/* ---------------- หลังบ้าน ---------------- */
async function pushAll(s) {
  if (!auth.currentUser) throw new Error("ยังไม่ได้เข้าสู่ระบบ");
  const live = l => (l || []).filter(x => !isDraft(x));
  const now = Date.now();
  const payload = {
    news: JSON.stringify(live(s.news)),
    activities: JSON.stringify(live(s.activities)),
    calendarEvents: JSON.stringify(s.calendarEvents || {}),
    settings: JSON.stringify(s.settings || {})
  };
  const drafts = JSON.stringify({
    news: (s.news || []).filter(isDraft),
    activities: (s.activities || []).filter(isDraft)
  });
  for (const [k, v] of Object.entries({ ...payload, drafts })) {
    if (v.length > LIMIT) throw new Error(`ข้อมูล "${k}" ใหญ่เกิน 1MB (มักเกิดจากรูปที่อัปโหลด) ลองใช้ลิงก์รูปแทน`);
  }
  await Promise.all([
    ...DOCS.map(n => setDoc(ref(n), { json: payload[n], updated: now })),
    setDoc(doc(db, "private", "drafts"), { json: drafts, updated: now })
  ]);
}

// ดึงข้อมูลทั้งหมด (รวมฉบับร่างและข้อเสนอแนะ) ลง localStorage สำหรับหลังบ้าน
async function pullAdminToLocal() {
  const get = async n => { const s = await getDoc(ref(n)); return s.exists() ? parse(s.data().json) : null; };
  const [news, acts, cal, set, dr] = await Promise.all([
    get("news"), get("activities"), get("calendarEvents"), get("settings"),
    getDoc(doc(db, "private", "drafts"))
  ]);
  const drafts = (dr.exists() && parse(dr.data().json)) || {};
  if (news || drafts.news) localStorage.setItem(KEYS.news, JSON.stringify([...(drafts.news || []), ...(news || [])]));
  if (acts || drafts.activities) localStorage.setItem(KEYS.activities, JSON.stringify([...(drafts.activities || []), ...(acts || [])]));
  if (cal) localStorage.setItem(KEYS.calendarEvents, JSON.stringify(cal));
  if (set) localStorage.setItem(KEYS.settings, JSON.stringify(set));
  const fb = await getDocs(query(collection(db, "feedback"), orderBy("date", "desc")));
  localStorage.setItem(KEYS.feedback, JSON.stringify(fb.docs.map(d => ({ id: d.id, ...d.data() }))));
}

// ดึงเฉพาะข้อมูลที่เผยแพร่แล้ว (ไม่มีฉบับร่าง) ลง localStorage — ใช้ตอนปิดหลังบ้าน
async function pullPublicToLocal() {
  await Promise.all(DOCS.map(async n => {
    const s = await getDoc(ref(n));
    if (s.exists()) localStorage.setItem(KEYS[n], s.data().json);
  }));
}

window.CKSC_DB = {
  ready,
  user: () => auth.currentUser,
  login: (email, pass) => signInWithEmailAndPassword(auth, email, pass),
  logout: () => signOut(auth),
  pushAll,
  pullAdminToLocal,
  pullPublicToLocal,
  deleteFeedback: id => deleteDoc(doc(db, "feedback", id))
};

/* ---------------- หน้าบ้าน ---------------- */
const adminOpen = () => document.getElementById("cksc-admin-host")?.style.display === "block";

function banner() {
  if (document.getElementById("cksc-update-banner")) return;
  const b = document.createElement("button");
  b.id = "cksc-update-banner";
  b.textContent = "มีข้อมูลใหม่ แตะเพื่อรีเฟรช ↻";
  b.style.cssText = "position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:9999;padding:10px 20px;border-radius:999px;border:1px solid #d6b46a;background:#091629;color:#d6b46a;font:600 13px inherit;cursor:pointer";
  b.onclick = () => location.reload();
  document.body.appendChild(b);
}

function reloadOnce() {
  const last = Number(sessionStorage.getItem("cksc_rl") || 0);
  if (Date.now() - last < 10000) return;       // กันรีโหลดวน
  sessionStorage.setItem("cksc_rl", String(Date.now()));
  location.reload();
}

const seen = new Set();
DOCS.forEach(n => onSnapshot(ref(n), snap => {
  if (!snap.exists() || adminOpen()) return;
  const json = snap.data().json;
  const initial = !seen.has(n); seen.add(n);
  if (localStorage.getItem(KEYS[n]) === json) return;
  localStorage.setItem(KEYS[n], json);
  initial ? reloadOnce() : banner();
}, err => console.warn("[CKSC] sync error:", err)));

document.addEventListener("submit", e => {
  const f = e.target;
  if (!f || f.id !== "feedbackForm") return;
  const type = f.elements.type?.value, message = (f.elements.message?.value || "").trim();
  if (!type || !message) return;
  addDoc(collection(db, "feedback"), {
    type, message: message.slice(0, 2000),
    contact: (f.elements.contact?.value || "").slice(0, 200),
    date: new Date().toISOString(), status: "รายการใหม่"
  }).catch(err => console.warn("[CKSC] feedback error:", err));
});





/* ---------------- แจ้งเตือนที่เข้าแถว (Web Push) ---------------- */
const VAPID_KEY = "BKd_i7eX87wUXtOoQibbgRs5L_Edj2rajBDIPlhUtC6yAy3zlD6jBeZB5KbWLEbv4NtQajpCqA884IIYoWmBqFA";

async function enableAssemblyPush() {
  let stage = "ขอสิทธิ์แจ้งเตือน";
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") throw new Error("ไม่ได้รับอนุญาต (" + perm + ")");

    stage = "ลงทะเบียน service worker";
    const reg = await navigator.serviceWorker.register("firebase-messaging-sw.js");
    await navigator.serviceWorker.ready;

    stage = "ขอ token จาก FCM";
    const token = await getToken(getMessaging(app), {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: reg
    });
    if (!token) throw new Error("ไม่ได้รับ token");

stage = "สมัครรับแจ้งเตือนที่เซิร์ฟเวอร์ (subscribeAssembly)";
    await httpsCallable(getFunctions(app, "asia-southeast1"), "subscribeAssembly")({ token });

    localStorage.setItem("cksc_push", "1");
  } catch (e) {
    e.stage = stage;
    throw e;
  }
}


function initPushButton() {
  const btn = document.getElementById("pushEnable");
  if (!btn) return;
  const label = t => { btn.textContent = t; };

  const supported = "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
  if (!supported) {
    btn.disabled = true;
    label("iPhone: กดแชร์ → เพิ่มไปยังหน้าจอโฮม แล้วเปิดจากไอคอนเพื่อรับแจ้งเตือน");
    return;
  }
  if (Notification.permission === "granted" && localStorage.getItem("cksc_push")) {
    btn.disabled = true;
    label("เปิดรับแจ้งเตือนแล้ว ✓");
    return;
  }
  if (Notification.permission === "denied") {
    btn.disabled = true;
    label("การแจ้งเตือนถูกปิดไว้ในเบราว์เซอร์");
    return;
  }

  btn.addEventListener("click", async () => {
    btn.disabled = true;
    label("กำลังเปิด...");
    try {
      await enableAssemblyPush();
      label("เปิดรับแจ้งเตือนแล้ว ✓");
    } catch (e) {
      console.warn("[CKSC] push error:", e);
      alert("พังที่ขั้น: " + e.stage + "\n" + (e.code || "") + "\n" + (e.message || e));
      btn.disabled = false;
      label("🔔 รับแจ้งเตือนที่เข้าแถว");
    }
  });
}

initPushButton();/* CKSC — ชั้นข้อมูลกลาง (Firebase) ใช้ร่วมกันทั้งหน้าบ้านและหลังบ้าน
   - หน้าบ้าน: ดึงข้อมูลที่เผยแพร่จาก Firestore ลง localStorage (แคช) แล้วรีโหลดครั้งเดียว
   - ฟอร์มข้อเสนอแนะ: ส่งเข้า Firestore
   - หลังบ้าน: window.CKSC_DB ให้ login / pushAll / pullAdminToLocal / pullPublicToLocal */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot, collection, addDoc, getDocs, deleteDoc, query, orderBy }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";
import { getMessaging, getToken }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";
import { getFunctions, httpsCallable }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const KEYS = {
  news: "cksc_news_v1",
  activities: "cksc_activities_v1",
  calendarEvents: "chakkham_calendar_events",
  settings: "cksc_settings_v1",
  feedback: "cksc_feedback_v1"
};
const DOCS = ["news", "activities", "calendarEvents", "settings"];
const ref = n => doc(db, "site", n);
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const isDraft = x => x && x.status === "draft";
const LIMIT = 900000; // Firestore จำกัด ~1MB ต่อเอกสาร

const ready = new Promise(res => { const un = onAuthStateChanged(auth, () => { un(); res(); }); });

/* ---------------- หลังบ้าน ---------------- */
async function pushAll(s) {
  if (!auth.currentUser) throw new Error("ยังไม่ได้เข้าสู่ระบบ");
  const live = l => (l || []).filter(x => !isDraft(x));
  const now = Date.now();
  const payload = {
    news: JSON.stringify(live(s.news)),
    activities: JSON.stringify(live(s.activities)),
    calendarEvents: JSON.stringify(s.calendarEvents || {}),
    settings: JSON.stringify(s.settings || {})
  };
  const drafts = JSON.stringify({
    news: (s.news || []).filter(isDraft),
    activities: (s.activities || []).filter(isDraft)
  });
  for (const [k, v] of Object.entries({ ...payload, drafts })) {
    if (v.length > LIMIT) throw new Error(`ข้อมูล "${k}" ใหญ่เกิน 1MB (มักเกิดจากรูปที่อัปโหลด) ลองใช้ลิงก์รูปแทน`);
  }
  await Promise.all([
    ...DOCS.map(n => setDoc(ref(n), { json: payload[n], updated: now })),
    setDoc(doc(db, "private", "drafts"), { json: drafts, updated: now })
  ]);
}

// ดึงข้อมูลทั้งหมด (รวมฉบับร่างและข้อเสนอแนะ) ลง localStorage สำหรับหลังบ้าน
async function pullAdminToLocal() {
  const get = async n => { const s = await getDoc(ref(n)); return s.exists() ? parse(s.data().json) : null; };
  const [news, acts, cal, set, dr] = await Promise.all([
    get("news"), get("activities"), get("calendarEvents"), get("settings"),
    getDoc(doc(db, "private", "drafts"))
  ]);
  const drafts = (dr.exists() && parse(dr.data().json)) || {};
  if (news || drafts.news) localStorage.setItem(KEYS.news, JSON.stringify([...(drafts.news || []), ...(news || [])]));
  if (acts || drafts.activities) localStorage.setItem(KEYS.activities, JSON.stringify([...(drafts.activities || []), ...(acts || [])]));
  if (cal) localStorage.setItem(KEYS.calendarEvents, JSON.stringify(cal));
  if (set) localStorage.setItem(KEYS.settings, JSON.stringify(set));
  const fb = await getDocs(query(collection(db, "feedback"), orderBy("date", "desc")));
  localStorage.setItem(KEYS.feedback, JSON.stringify(fb.docs.map(d => ({ id: d.id, ...d.data() }))));
}

// ดึงเฉพาะข้อมูลที่เผยแพร่แล้ว (ไม่มีฉบับร่าง) ลง localStorage — ใช้ตอนปิดหลังบ้าน
async function pullPublicToLocal() {
  await Promise.all(DOCS.map(async n => {
    const s = await getDoc(ref(n));
    if (s.exists()) localStorage.setItem(KEYS[n], s.data().json);
  }));
}

window.CKSC_DB = {
  ready,
  user: () => auth.currentUser,
  login: (email, pass) => signInWithEmailAndPassword(auth, email, pass),
  logout: () => signOut(auth),
  pushAll,
  pullAdminToLocal,
  pullPublicToLocal,
  deleteFeedback: id => deleteDoc(doc(db, "feedback", id))
};

/* ---------------- หน้าบ้าน ---------------- */
const adminOpen = () => document.getElementById("cksc-admin-host")?.style.display === "block";

function banner() {
  if (document.getElementById("cksc-update-banner")) return;
  const b = document.createElement("button");
  b.id = "cksc-update-banner";
  b.textContent = "มีข้อมูลใหม่ แตะเพื่อรีเฟรช ↻";
  b.style.cssText = "position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:9999;padding:10px 20px;border-radius:999px;border:1px solid #d6b46a;background:#091629;color:#d6b46a;font:600 13px inherit;cursor:pointer";
  b.onclick = () => location.reload();
  document.body.appendChild(b);
}

function reloadOnce() {
  const last = Number(sessionStorage.getItem("cksc_rl") || 0);
  if (Date.now() - last < 10000) return;       // กันรีโหลดวน
  sessionStorage.setItem("cksc_rl", String(Date.now()));
  location.reload();
}

const seen = new Set();
DOCS.forEach(n => onSnapshot(ref(n), snap => {
  if (!snap.exists() || adminOpen()) return;
  const json = snap.data().json;
  const initial = !seen.has(n); seen.add(n);
  if (localStorage.getItem(KEYS[n]) === json) return;
  localStorage.setItem(KEYS[n], json);
  initial ? reloadOnce() : banner();
}, err => console.warn("[CKSC] sync error:", err)));

document.addEventListener("submit", e => {
  const f = e.target;
  if (!f || f.id !== "feedbackForm") return;
  const type = f.elements.type?.value, message = (f.elements.message?.value || "").trim();
  if (!type || !message) return;
  addDoc(collection(db, "feedback"), {
    type, message: message.slice(0, 2000),
    contact: (f.elements.contact?.value || "").slice(0, 200),
    date: new Date().toISOString(), status: "รายการใหม่"
  }).catch(err => console.warn("[CKSC] feedback error:", err));
});





/* ---------------- แจ้งเตือนที่เข้าแถว (Web Push) ---------------- */
const VAPID_KEY = "BKd_i7eX87wUXtOoQibbgRs5L_Edj2rajBDIPlhUtC6yAy3zlD6jBeZB5KbWLEbv4NtQajpCqA884IIYoWmBqFA";

async function enableAssemblyPush() {
  let stage = "ขอสิทธิ์แจ้งเตือน";
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") throw new Error("ไม่ได้รับอนุญาต (" + perm + ")");

    stage = "ลงทะเบียน service worker";
    const reg = await navigator.serviceWorker.register("firebase-messaging-sw.js");
    await navigator.serviceWorker.ready;

    stage = "ขอ token จาก FCM";
    const token = await getToken(getMessaging(app), {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: reg
    });
    if (!token) throw new Error("ไม่ได้รับ token");

stage = "สมัครรับแจ้งเตือนที่เซิร์ฟเวอร์ (subscribeAssembly)";
    await httpsCallable(getFunctions(app, "asia-southeast1"), "subscribeAssembly")({ token });

    localStorage.setItem("cksc_push", "1");
  } catch (e) {
    e.stage = stage;
    throw e;
  }
}


function initPushButton() {
  const btn = document.getElementById("pushEnable");
  if (!btn) return;
  const label = t => { btn.textContent = t; };

  const supported = "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
  if (!supported) {
    btn.disabled = true;
    label("iPhone: กดแชร์ → เพิ่มไปยังหน้าจอโฮม แล้วเปิดจากไอคอนเพื่อรับแจ้งเตือน");
    return;
  }
  if (Notification.permission === "granted" && localStorage.getItem("cksc_push")) {
    btn.disabled = true;
    label("เปิดรับแจ้งเตือนแล้ว ✓");
    return;
  }
  if (Notification.permission === "denied") {
    btn.disabled = true;
    label("การแจ้งเตือนถูกปิดไว้ในเบราว์เซอร์");
    return;
  }

  btn.addEventListener("click", async () => {
    btn.disabled = true;
    label("กำลังเปิด...");
    try {
      await enableAssemblyPush();
      label("เปิดรับแจ้งเตือนแล้ว ✓");
    } catch (e) {
      console.warn("[CKSC] push error:", e);
      alert("พังที่ขั้น: " + e.stage + "\n" + (e.code || "") + "\n" + (e.message || e));
      btn.disabled = false;
      label("🔔 รับแจ้งเตือนที่เข้าแถว");
    }
  });
}

initPushButton();
