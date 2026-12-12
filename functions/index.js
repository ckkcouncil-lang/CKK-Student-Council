const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");

const BOT_TOKEN = defineSecret("8732327586:AAFWiZKxUn98Kn6uNH2ud8Bzo9UvJfbiMnQ");
const CHAT_ID = defineSecret("-1005930708514");

exports.notifyFeedback = onDocumentCreated(
  {
    document: "feedback/{id}",
    secrets: [BOT_TOKEN, CHAT_ID],
    region: "asia-southeast1" // ต้องตรงกับตำแหน่งของ Firestore (ดูในหน้า Firestore Console)
  },
  async (event) => {
    const data = event.data && event.data.data();
    if (!data) return;

    const text =
      "📩 ความคิดเห็นใหม่ถึงสภานักเรียน\n" +
      "หัวข้อ: " + String(data.type || "-").slice(0, 60) + "\n\n" +
      String(data.message || "").slice(0, 500);

    const res = await fetch(
      "https://api.telegram.org/bot" + BOT_TOKEN.value() + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT_ID.value(), text })
      }
    );

    if (!res.ok) {
      console.error("Telegram error", res.status, await res.text());
    }
  }
);
