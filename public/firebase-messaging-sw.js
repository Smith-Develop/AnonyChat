importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js');

const firebaseConfig = {
    apiKey: "AIzaSyCJU8kjYKcFlMvE2r1iZ9vVjjjGKQDJTqE",
    authDomain: "instapos-9c43a.firebaseapp.com",
    databaseURL: "https://instapos-9c43a-default-rtdb.firebaseio.com",
    projectId: "instapos-9c43a",
    storageBucket: "instapos-9c43a.firebasestorage.app",
    messagingSenderId: "1087742026691",
    appId: "1:1087742026691:web:f7e03418d26c1f5fed5376"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    // Customize notification here
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/logo.png',
        badge: '/logo.png',
        vibrate: [200, 100, 200]
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
