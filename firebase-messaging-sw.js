importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB7ZHNH_YKUK9mCMGlFWwtRdrwlTcIxzlQ",
  authDomain: "chakkham-council.firebaseapp.com",
  projectId: "chakkham-council",
  messagingSenderId: "169671216741",
  appId: "1:169671216741:web:44224f3fdbaf548f46808c"
});

const messaging = firebase.messaging();
const BASE = self.registration.scope;   // โฟลเดอร์ของเว็บ เช่น https://.../ชื่อrepo/

messaging.onBackgroundMessage(payload => {
  const d = payload.data || {};
  self.registration.showNotification(d.title || "สภานักเรียน", {
    body: d.body || "",
    icon: BASE + "logodyc.png",
    badge: BASE + "logodyc.png",
    tag: "assembly",
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: BASE + "#home" }
  });
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || BASE;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ("focus" in c) { c.navigate(url); return c.focus(); }
      }
      return clients.openWindow(url);
    })
  );
});
