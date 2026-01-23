import { messaging } from '../../lib/firebase';
import { getToken, onMessage } from 'firebase/messaging';

export const NotificationService = {
    // Generate and play notification sound using Web Audio API
    playNotificationSound: () => {
        const soundId = localStorage.getItem('notificationSound') || 'beep';
        if (soundId === 'none') return;
        try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            switch (soundId) {
                case 'beep': playBeep(audioContext); break;
                case 'ding': playDing(audioContext); break;
                case 'pop': playPop(audioContext); break;
                case 'chime': playChime(audioContext); break;
                default: playBeep(audioContext);
            }
        } catch (err) {
            console.error('Error playing notification sound:', err);
        }
    },

    // Initialize FCM and request permission
    init: async (): Promise<string | null> => {
        if (!messaging) {
            console.warn('Messaging not supported (no serviceWorker?)');
            return null;
        }

        try {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                try {
                    const token = await getToken(messaging);
                    console.log('FCM Token:', token);

                    // Foreground message listener
                    onMessage(messaging, (payload) => {
                        console.log('Message received in foreground:', payload);
                        const { title, body } = payload.notification || {};
                        if (title && body) {
                            NotificationService.showNotification(title, body);
                            NotificationService.playNotificationSound();
                        }
                    });

                    return token;
                } catch (getTokenErr) {
                    console.error('Error retrieving token:', getTokenErr);
                    return null;
                }
            } else {
                console.warn('Permission denied');
                return null;
            }
        } catch (error) {
            console.error('An error occurred while retrieving token. ', error);
            return null;
        }
    },

    requestPermission: async (): Promise<boolean> => {
        const token = await NotificationService.init();
        return !!token;
    },

    // Show browser notification with message content
    showNotification: async (senderName: string, messageContent: string) => {
        if (Notification.permission === 'granted') {
            const appIcon = localStorage.getItem('appIcon') || '💬';

            const title = `${appIcon} ${senderName}`;
            const options: any = {
                body: messageContent,
                icon: '/logo.png',
                badge: '/logo.png',
                tag: 'message-notification',
                requireInteraction: false,
                silent: false,
                vibrate: [200, 100, 200]
            };

            try {
                // Priority: Try to use Persistent Notifications (Service Worker) -> Standard on Mobile
                if ('serviceWorker' in navigator) {
                    const registration = await navigator.serviceWorker.getRegistration();
                    if (registration) {
                        console.log('Using SW for notification');
                        registration.showNotification(title, options);
                        return;
                    }
                }
            } catch (err) {
                console.error('SW Notification failed, falling back:', err);
            }

            // Fallback: Non-persistent notification (Desktop mainly)
            try {
                const notification = new Notification(title, options);

                // Auto close after 5 seconds
                setTimeout(() => notification.close(), 5000);

                // Focus window when notification is clicked
                notification.onclick = (e) => {
                    e.preventDefault();
                    window.focus();
                    notification.close();
                };
            } catch (err) {
                console.error('Standard Notification failed:', err);
            }
        } else {
            console.warn('Notification permission not granted');
        }
    }
};

// Sound generation functions using Web Audio API

function playBeep(audioContext: AudioContext) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

function playDing(audioContext: AudioContext) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 1200;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

function playPop(audioContext: AudioContext) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.1);
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playChime(audioContext: AudioContext) {
    const frequencies = [523.25, 659.25, 783.99]; // C, E, G

    frequencies.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = freq;
        oscillator.type = 'sine';

        const startTime = audioContext.currentTime + (index * 0.1);
        gainNode.gain.setValueAtTime(0.2, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.4);
    });
}
