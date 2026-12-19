/* Pousada Maré · gestão: recebe os avisos (Web Push) mesmo com a gestão fechada */
self.addEventListener("install", function () {
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(self.clients.claim());
});

self.addEventListener("push", function (e) {
  var d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch (x) {
    d = { title: "Pousada Maré", body: e.data ? e.data.text() : "" };
  }
  e.waitUntil(
    self.registration.showNotification(d.title || "Pousada Maré", {
      body: d.body || "",
      tag: d.tag || "mare",
      renotify: true,
      icon: "/img/gestao-192.png",
      badge: "/img/gestao-192.png",
      data: { url: d.url || "/gestao" },
      vibrate: [150, 80, 150],
    }),
  );
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "/gestao";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i];
        if (c.url.indexOf("/gestao") >= 0 && "focus" in c) {
          c.postMessage({ tipo: "abrir", url: url });
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
