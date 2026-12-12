import { firebaseConfig } from "./firebase-config.js";
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, doc, collection, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

const DAILY_LIMIT = 30;

// วันตามเวลาไทย (UTC+7) ต้องตรงกับ Firestore Rules
function thaiDay() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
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
};