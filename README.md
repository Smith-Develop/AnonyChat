# 👻 AnonyChat - Mensajería Segura de Persistencia Cero

![Banner de AnonyChat](<!-- Insertar Imagen del Banner Aquí -->)

AnonyChat es una aplicación de mensajería segura y centrada en la privacidad, diseñada con una arquitectura de **"Persistencia Cero"**. Los mensajes se cifran localmente, se transmiten a través de Firebase y **se eliminan automáticamente de la nube** inmediatamente después de su entrega. Tus datos viven solo en tu dispositivo.

## ✨ Características Principales

- **🔐 Cifrado de Extremo a Extremo**: Los mensajes se cifran en tu dispositivo antes de enviarse y solo el destinatario puede descifrarlos.
- **☁️ Persistencia Cero**: El servidor actúa solo como un retransmisor. Los mensajes se eliminan de Firebase Realtime Database instantáneamente después de la entrega.
- **📱 PWA Ready**: Instalable como una aplicación nativa en móviles y escritorio con capacidades offline.
- **👤 Avatares de Usuario**: Fotos de perfil personalizables sincronizadas entre dispositivos.
- **🌍 Internacionalización**: Soporte completo para Español (🇪🇸) e Inglés (🇺🇸).
- **🛡️ Panel de Admin**: Panel especializado para gestión de usuarios y monitoreo del sistema.
- **🌙 Modo Oscuro**: Cambio de tema claro/oscuro integrado.

## 📸 Capturas de Pantalla

### Inicio de Sesión
*Entrada segura con selección de idioma.*
![Pantalla de Login](<!-- Insertar Captura de Login Aquí -->)

### Dashboard y Lista de Chats
*Gestiona tus conversaciones con previsualizaciones en tiempo real.*
![Pantalla de Dashboard](<!-- Insertar Captura de Dashboard Aquí -->)

### Sala de Chat Segura
*Mensajería en tiempo real con borrado instantáneo en la nube.*
![Pantalla de Chat](<!-- Insertar Captura de Chat Aquí -->)

### Perfil de Usuario
*Personaliza tu avatar, idioma y seguridad.*
![Pantalla de Perfil](<!-- Insertar Captura de Perfil Aquí -->)

### Panel de Administración
*Gestión de usuarios y supervisión (Solo Admin).*
![Pantalla de Admin](<!-- Insertar Captura de Admin Aquí -->)

## 🛠️ Tecnologías

- **Frontend**: React 18, TypeScript, Vite
- **Estilos**: Tailwind CSS, PostCSS
- **Estado/Almacenamiento**: Dexie.js (IndexedDB), React Context API
- **Backend/Auth**: Firebase Auth, Firestore (Perfiles), Realtime Database (Relay de Mensajes)
- **Cifrado**: Web Crypto API (AES-GCM)
- **Internacionalización**: i18next, react-i18next

## 🚀 Guía de Configuración e Instalación

### Prerrequisitos
- Node.js (v18+)
- npm o yarn
- Una cuenta de Google para Firebase

### 1. Configuración de Firebase

Para que la aplicación funcione, necesitas configurar un proyecto en Firebase:

1.  Ve a [Firebase Console](https://console.firebase.google.com/) y crea un nuevo proyecto.
2.  **Authentication**:
    *   Habilita el método de inicio de sesión **Email/Password**.
3.  **Firestore Database**:
    *   Crea una base de datos en modo producción.
    *   **Reglas de Seguridad**:
        ```javascript
        rules_version = '2';
        service cloud.firestore {
          match /databases/{database}/documents {
            match /users/{userId} {
              allow read: if request.auth != null;
              allow write: if request.auth != null && request.auth.uid == userId;
            }
          }
        }
        ```
4.  **Realtime Database**:
    *   Crea una base de datos (se usará para el tránsito de mensajes).
    *   **Reglas de Seguridad**:
        ```json
        {
          "rules": {
            "messages": {
              "$userId": {
                // Solo el dueño puede leer/borrar sus mensajes
                ".read": "auth != null && auth.uid === $userId",
                ".write": "auth != null", 
                // Cualquiera autenticado puede escribir (enviar) mensajes a otros
                "$messageId": {
                  ".validate": "newData.hasChildren(['content', 'senderId', 'timestamp'])"
                }
              }
            }
          }
        }
        ```
5.  **Obtener Credenciales**:
    *   Ve a Configuración del Proyecto -> General -> Tus apps -> Aplicación web.
    *   Copia las credenciales (`apiKey`, `authDomain`, etc.).

### 2. Instalación Local

1.  **Clonar el repositorio**
    ```bash
    git clone https://github.com/tu-usuario/anonychat.git
    cd anonychat
    ```

2.  **Instalar dependencias**
    ```bash
    npm install
    ```

3.  **Configurar Entorno**
    Copia el archivo de ejemplo y configura tus credenciales:
    ```bash
    cp .env.example .env
    ```
    Edita `.env` y pega tus claves de Firebase obtenidas en el paso anterior.

4.  **Ejecutar Servidor de Desarrollo**
    ```bash
    npm run dev
    ```

## 📦 Despliegue

### Opción 1: Vercel (Recomendado)
1.  Instala Vercel CLI: `npm i -g vercel`
2.  Ejecuta `vercel` en la raíz del proyecto.
3.  Configura las variables de entorno en el panel de Vercel (copia el contenido de tu `.env`).

### Opción 2: Firebase Hosting
1.  Inicializa hosting: `firebase init hosting`
2.  Configura el directorio público como `dist`.
3.  Configura como SPA (Single Page App): Sí.
4.  Construye: `npm run build`
5.  Despliega: `firebase deploy`

## 🔒 Modelo de Seguridad

1.  **Alice envía mensaje**: El contenido se cifra con AES-GCM usando la clave compartida del chat.
2.  **Transferencia**: El payload cifrado se sube a Firebase Realtime Database.
3.  **Bob recibe**: Su app escucha el nodo, descarga el payload y lo descifra localmente.
4.  **Limpieza**: Las apps de Alice y Bob activan independientemente un comando de borrado para eliminar el payload cifrado de la nube.
5.  **Resultado**: El mensaje existe SOLO en el IndexedDB local de Alice y Bob.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.
