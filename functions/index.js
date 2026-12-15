const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");

admin.initializeApp();

const BOT_TOKEN = defineSecret("TELEGRAM_BOT_TOKEN");
const CHAT_ID = defineSecret("TELEGRAM_CHAT_ID");
const REGION = "asia-southeast1"; // ต้องตรงกับตำแหน่งของ Firestore

const parse = s => { try { return JSON.parse(s) || {}; } catch { return {}; } };

async function sendTelegram(text) {
  const res = await fetch(
    "https://api.telegram.org/bot" + BOT_TOKEN.value() + "/sendMessage",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID.value(), text })
    }
  );
  if (!res.ok) console.error("Telegram error", res.status, await res.text());
}

/* ---------- ความคิดเห็นใหม่ -> Telegram ---------- */
exports.notifyFeedback = onDocumentCreated(
  { document: "feedback/{id}", secrets: [BOT_TOKEN, CHAT_ID], region: REGION },
  async (event) => {
    const data = event.data && event.data.data();
    if (!data) return;

    await sendTelegram(
      "📩 ความคิดเห็นใหม่ถึงสภานักเรียน\n" +
      "หัวข้อ: " + String(data.type || "-").slice(0, 60) + "\n\n" +
      String(data.message || "").slice(0, 500)
    );
  }
);

/* ---------- นักเรียนกดสมัครรับแจ้งเตือน ---------- */
exports.subscribeAssembly = onCall({ region: REGION }, async (req) => {
  const token = req.data && req.data.token;
  if (typeof token !== "string" || token.length < 50 || token.length > 4096) {
    throw new HttpsError("invalid-argument", "bad token");
  }
  try {
    const res = await admin.messaging().subscribeToTopic([token], "assembly");
    console.log("subscribe result:", JSON.stringify(res));
    if (res.failureCount > 0) {
      const err = res.errors && res.errors[0] && res.errors[0].error;
      console.error("subscribe failed:", err && err.code, err && err.message);
      throw new HttpsError("failed-precondition", "subscribe-failed: " + ((err && err.code) || "unknown"));
    }
    return { ok: true };
  } catch (e) {
    if (e instanceof HttpsError) throw e;
    console.error("subscribeToTopic error:", e && e.code, e && e.message, e && e.stack);
    throw new HttpsError("internal", "subscribeToTopic: " + ((e && e.code) || "") + " " + ((e && e.message) || String(e)));
  }
});
/* ---------- แอดมินแก้ที่เข้าแถว -> Push + Telegram ---------- */
exports.notifyAssembly = onDocumentUpdated(
  { document: "site/settings", secrets: [BOT_TOKEN, CHAT_ID], region: REGION },
  async (event) => {
    const before = parse(event.data.before.data()?.json).assembly || {};
    const after = parse(event.data.after.data()?.json).assembly || {};

    console.log("assembly before/after:", JSON.stringify(before), JSON.stringify(after));

    if (!after.place) return;
    if (before.place === after.place && before.note === after.note) return;

    const place = String(after.place).slice(0, 100);
    const note = after.note ? String(after.note).slice(0, 300) : "";

    try {
      await admin.messaging().send({
        topic: "assembly",
        data: {
          title: "อัปเดตที่เข้าแถว",
          body: "วันนี้เข้าแถวที่ " + place + (note ? "\n" + note : "")
        },
        webpush: { headers: { Urgency: "high", TTL: "3600" } }
      });
    } catch (e) {
      console.error("FCM error", e);
    }

    await sendTelegram(
      "📍 อัปเดตสถานที่เข้าแถว\nวันนี้เข้าแถวที่: " + place + (note ? "\n" + note : "")
    );
  }
);
