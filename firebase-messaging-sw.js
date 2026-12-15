importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "...", authDomain: "...", projectId: "...",
  messagingSenderId: "...", appId: "..."   // ค่าเดียวกับใน firebase-config.js
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
  const d = payload.data || {};
  self.registration.showNotification(d.title || "สภานักเรียน", {
    body: d.body || "",
    icon: "/polo.png",
    badge: "/polo.png",
    data: { url: "/#home" }
  });
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data?.url || "/"));
});
