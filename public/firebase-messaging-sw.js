importScripts(
  "https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js"
);

// Initialize the Firebase app in the service worker
const firebaseConfig = {
  apiKey: "AIzaSyBmV28z1vsM9IpZbSR59qPEH_RM-XaR7u0",
  authDomain: "ammart-10453.firebaseapp.com",
  projectId: "ammart-10453",
  storageBucket: "ammart-10453.appspot.com",
  messagingSenderId: "463080516248",
  appId: "1:463080516248:web:029f40a9f537d0490a3eed",
  measurementId: "G-S1LJ3412EK",
};

firebase?.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase?.messaging();

messaging.onBackgroundMessage(function (payload) {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
