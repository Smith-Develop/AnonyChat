// Notification Service for playing sounds when messages arrive
// Using Web Audio API to generate sounds without external files

export const NotificationService = {
    // Generate and play notification sound using Web Audio API
    playNotificationSound: () => {
        const soundId = localStorage.getItem('notificationSound') || 'beep';

        if (soundId === 'none') return;

        try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

            switch (soundId) {
                case 'beep':
                    playBeep(audioContext);
                    break;
                case 'ding':
                    playDing(audioContext);
                    break;
                case 'pop':
                    playPop(audioContext);
                    break;
                case 'chime':
                    playChime(audioContext);
                    break;
                default:
                    playBeep(audioContext);
            }
        } catch (err) {
            console.error('Error playing notification sound:', err);
        }
    },

    // Request notification permission (for browser notifications)
    requestPermission: async (): Promise<boolean> => {
        if (!('Notification' in window)) {
            console.log('This browser does not support notifications');
            return false;
        }

        if (Notification.permission === 'granted') {
            return true;
        }

        if (Notification.permission !== 'denied') {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }

        return false;
    },

    // Show browser notification with message content
    showNotification: (senderName: string, messageContent: string) => {
        if (Notification.permission === 'granted') {
            const appName = localStorage.getItem('appName') || 'AnonyChat';
            const appIcon = localStorage.getItem('appIcon') || '💬';

            const notification = new Notification(`${appIcon} ${senderName}`, {
                body: messageContent,
                icon: '/logo.png',
                badge: '/logo.png',
                tag: 'message-notification',
                requireInteraction: false,
                silent: false
            });

            // Auto close after 5 seconds
            setTimeout(() => notification.close(), 5000);

            // Focus window when notification is clicked
            notification.onclick = () => {
                window.focus();
                notification.close();
            };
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
