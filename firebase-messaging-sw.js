importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB7ZHNH_YKUK9mCMGlFWwtRdrwlTcIxzlQ",
  authDomain: "chakkham-council.firebaseapp.com",
  projectId: "chakkham-council",
  messagingSenderId: "169671216741",
  appId:appId:"1:169671216741:web:44224f3fdbaf548f46808c"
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
