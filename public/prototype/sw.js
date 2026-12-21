// The prototype's service worker, for the Phone check's test alert only. It keeps no files, so the prototype is
// never stale. Scope /prototype/. Plan: §17.2, §17.4.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let m = {};
  try { m = e.data.json(); } catch { /* an alert with no words */ }
  e.waitUntil(self.registration.showNotification(m.title || 'HairLove', { body: m.body || 'Test alert', icon: 'img/icon-192.png', tag: 'phone-check' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((c) => (c[0] ? c[0].focus() : self.clients.openWindow('/prototype/#phone-check'))));
});
