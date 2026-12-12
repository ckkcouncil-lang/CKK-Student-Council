import { firebaseConfig } from "./firebase-config.js";
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, doc, collection, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

const DAILY_LIMIT = 50;
const TELEGRAM_BRIDGE_URL =
  "https://script.google.com/macros/s/AKfycbyWBy4zerLk6JnTH7QjSZGw1A0llY5IRowG0vVDr4pDWX6s4Ub_h6PZLIcX941Kw40j5w/exec";

// วันตามเวลาไทย (UTC+7) ต้องตรงกับ Firestore Rules
function thaiDay() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

async function notifyTelegramFeedback(topic, detail) {
  try {
    await fetch(TELEGRAM_BRIDGE_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, detail }),
    });
  } catch (err) {
    console.error("Telegram notify error:", err);
  }
}

window.CKSC_sendFeedback = async function ({ type, message }) {
  const day = thaiDay();
  const counterRef = doc(db, "feedbackCounter", day);
  const feedbackRef = doc(collection(db, "feedback"));

  await runTransaction(db, async tx => {
    const snap = await tx.get(counterRef);
    const count = snap.exists() ? snap.data().count : 0;
    if (count >= DAILY_LIMIT) throw new Error("daily-limit");

    tx.set(counterRef, { count: count + 1 });
    tx.set(feedbackRef, {
      id: feedbackRef.id,
      type,
      message,
      date: new Date().toISOString(),
      status: "รายการใหม่",
      day
    });
  });

  await notifyTelegramFeedback(type, message);
};
