# 👻 AnonyChat - Secure Zero-Persistence Messaging

![AnonyChat Banner](<!-- Insert Banner Image Here -->)

AnonyChat is a secure, privacy-focused messaging application designed with a **"Zero-Persistence"** architecture. Messages are encrypted locally, transmitted via Firebase, and **automatically deleted from the cloud** immediately upon delivery. Your data lives only on your device.

## ✨ Key Features

- **🔐 End-to-End Encryption**: Messages are encrypted on your device before sending and decrypted only by the recipient.
- **☁️ Zero-Persistence**: The server acts only as a relay. Messages are deleted from Firebase Realtime Database instantly after delivery.
- **📱 PWA Ready**: Installable as a native app on mobile and desktop with offline capabilities.
- **👤 User Avatars**: Customizable profile pictures synced across devices.
- **🌍 Internationalization**: Full support for English (🇺🇸) and Spanish (🇪🇸).
- **🛡️ Admin Dashboard**: specialized panel for user management and system monitoring.
- **🌙 Dark Mode**: Built-in dark/light theme switching.

## 📸 Screenshots

### Login & Authentication
*Secure entry with language selection.*
![Login Screen](<!-- Insert Login Screenshot Here -->)

### Dashboard & Chat List
*Manage your conversations with real-time previews.*
![Dashboard Screen](<!-- Insert Dashboard Screenshot Here -->)

### Secure Chat Room
*Real-time messaging with instant cloud deletion.*
![Chat Room Screen](<!-- Insert Chat Room Screenshot Here -->)

### User Profile & Settings
*Customize your avatar, language, and security settings.*
![Profile Screen](<!-- Insert Profile Screenshot Here -->)

### Admin Panel
*User management and system oversight (Admin only).*
![Admin Panel Screen](<!-- Insert Admin Panel Screenshot Here -->)

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, PostCSS
- **State/Storage**: Dexie.js (IndexedDB), React Context API
- **Backend/Auth**: Firebase Auth, Firestore (Profiles), Realtime Database (Message Relay)
- **Encryption**: Web Crypto API (AES-GCM)
- **Internationalization**: i18next, react-i18next

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/anonychat.git
   cd anonychat
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   Create a `.env` file in the root directory with your Firebase config:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_bucket.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
   VITE_VAPID_KEY=your_fcm_vapid_key
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## 🏗️ Project Structure

```
src/
├── components/     # Reusable UI components (ChatRoom, ChatList, Modals)
├── context/        # Global state (Auth, Theme)
├── features/       # Business logic (ChatService, NotificationService)
├── lib/            # Utilities (Firebase init, Crypto, DB schema)
├── locales/        # Translation JSONs (en, es)
├── pages/          # Full page views (Login, Dashboard, Profile, Admin)
└── hooks/          # Custom React hooks
```

## 🔒 Security Model

1. **Alice sends message**: Content is encrypted with AES-GCM using the chat's shared key.
2. **Transfer**: Encrypted payload is pushed to Firebase Realtime Database.
3. **Bob receives message**: app listens to the node, downloads the payload, and decrypts it locally.
4. **Cleanup**: Alice & Bob's apps independently trigger a delete command to remove the encrypted payload from Firebase.
5. **Result**: The message exists ONLY in Alice and Bob's local IndexedDB.

## 📄 License

This project is licensed under the MIT License.
