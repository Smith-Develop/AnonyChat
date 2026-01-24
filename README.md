# 👻 AnonyChat - Mensajería Segura de Persistencia Cero

![Banner de AnonyChat](https://github.com/user-attachments/assets/20561535-0d02-4fd0-bd25-891cafb67360)

AnonyChat es una aplicación de mensajería segura y centrada en la privacidad, diseñada con una arquitectura de **"Persistencia Cero"**. Los mensajes se cifran localmente, se transmiten a través de Firebase y **se eliminan automáticamente de la nube** inmediatamente después de su entrega. Tus datos viven solo en tu dispositivo.

> [!TIP]
> **🚀 ¡Prueba la Demo en Vivo!**
> Accede a la aplicación desplegada aquí: [https://anonychat-demo.vercel.app](https://anonychat-demo.vercel.app) (¡Registrate y pruébalo!)

## ✨ Características Principales

- **🔐 Cifrado de Extremo a Extremo**: Los mensajes se cifran en tu dispositivo antes de enviarse y solo el destinatario puede descifrarlos.
- **🔢 Sistema de Seguridad PIN**: Bloqueo automático de la app al minimizar y cierre de sesión automático tras 4 intentos fallidos.
- **☁️ Persistencia Cero**: El servidor actúa solo como un retransmisor. Los mensajes se eliminan de Firebase Realtime Database instantáneamente después de la entrega.
- **� Sistema de Notificaciones Inteligente**: Notificaciones push integradas con sonidos personalizables y alertas visuales.
- **�📱 PWA Ready**: Instalable como una aplicación nativa en móviles y escritorio con capacidades offline.
- **�️ Control Total de Datos**: "Zona de Peligro" permite eliminar permanentemente todo el historial de chats local.
- **�👤 Avatares de Usuario**: Fotos de perfil personalizables sincronizadas entre dispositivos.
- **🌍 Internacionalización**: Soporte completo para Español (🇪🇸) e Inglés (🇺🇸).
- **🛡️ Panel de Admin**: Panel especializado para gestión de usuarios y monitoreo del sistema.
- **🌙 Modo Oscuro**: Cambio de tema claro/oscuro integrado.

## 📸 Capturas de Pantalla

### 1. Inicio de Sesión
*Entrada segura con selección de idioma y tema.*
| Escritorio | Móvil |
| :---: | :---: |
| ![Login Desk](https://github.com/user-attachments/assets/4153a341-cf17-4cf7-913a-7105da3b406a) | ![Login Mobile](https://github.com/user-attachments/assets/4603890b-87a0-44af-95e2-89ac36c53167) |

### 2. Dashboard y Lista de Chats
*Vista principal con lista de conversaciones activas, estados de lectura y previsualización de mensajes descifrados.*
| Escritorio | Móvil |
| :---: | :---: |
| ![Dashboard Desk](https://github.com/user-attachments/assets/853a6c1a-6190-44ed-ac7f-871c779ceaad) | ![Dashboard Mobile](https://github.com/user-attachments/assets/d792a5f4-9f03-41a3-aa4c-d55ea696a72b) |

### 3. Sala de Chat Segura
*Interfaz de chat en tiempo real. Los mensajes aquí mostrados están almacenados solo localmente en IndexedDB.*
| Escritorio | Móvil |
| :---: | :---: |
| ![Chat Room Desk](https://github.com/user-attachments/assets/89c99609-80cc-4856-816d-1fe82a98aaa8) | ![Chat Room Mobile](https://github.com/user-attachments/assets/78939c23-c8c4-4482-9dd6-f6db1fe5dc45) |

### 4. Perfil de Usuario
*Gestión de cuenta, cambio de contraseña, selección de idioma, y personalización de avatar.*
![Profile](https://github.com/user-attachments/assets/6f3b8fa2-974b-4bef-bf96-6890fd52fa8b)

### 5. Nuevo Chat
*Buscador de usuarios para iniciar nuevas conversaciones privadas.*
![New Chat](https://github.com/user-attachments/assets/f348ff18-342f-4fc9-af13-b3d1a4a761fc)

### 6. Panel de Administración
*Control total sobre los usuarios registrados (Vista solo para administradores).*
![Admin Panel](https://github.com/user-attachments/assets/d5da9bbd-4d17-4cd7-9b7f-47d4026a40b6)

---

## 🧩 Arquitectura y Componentes

La aplicación está construida de manera modular utilizando React y TypeScript. A continuación, se detallan los componentes y servicios principales:

### Servicios Core (`src/features/`)
*   **`ChatService`**: El corazón de la lógica de mensajería.
    *   **Envío (Fan-out)**: Cifra el mensaje y lo envía a la bandeja de entrada de cada destinatario en Firebase RTDB.
    *   **Recepción (Listen)**: Escucha nuevos nodos hijos en la ruta del usuario, descarga el mensaje, lo descifra y lo guarda en `Dexie` (IndexedDB).
    *   **Auto-Borrado**: Una vez el mensaje es recibido y guardado localmente, envía una orden para eliminarlo del servidor, logrando la "Persistencia Cero".
    *   **SyncProfiles**: Sincroniza las fotos de perfil de Firestore con la base de datos local para mostrar avatares actualizados incluso offline.

*   **`NotificationService`**: Sistema completo de alertas.
    *   **Integración FCM**: Utiliza Firebase Cloud Messaging para recibir push notifications incluso si la app está en segundo plano.
    *   **Web Audio API**: Genera sonidos personalizados (Beep, Ding, Pop, Chime) sintéticamente sin necesidad de archivos de audio externos.
    *   **Service Worker**: Gestiona notificaciones persistentes en móviles y escritorio.

### Componentes UI (`src/components/`)
*   **`ChatList`**: Renderiza la lista lateral de conversaciones. Se suscribe a `Dexie` mediante `useLiveQuery` para actualizaciones reactivas en tiempo real. Maneja la lógica de "último mensaje" y contadores de no leídos.
*   **`ChatRoom`**: La vista de la conversación. Gestiona la entrada de texto, el scroll automático, y el renderizado de burbujas de mensaje (propias vs ajenas).
*   **`ProtectedRoute`**: Wrapper de seguridad que valida el estado de autenticación (y rol de admin) antes de permitir el acceso a rutas privadas.
*   **`ThemeCustomizer` y `DarkModeToggle`**: Gestionan la preferencia visual del usuario (colores y modo oscuro), persistiendo la configuración en `localStorage`.

### Páginas (`src/pages/`)
*   **`Dashboard`**: Contenedor principal. Orquesta la disposición responsiva entre `ChatList` y `ChatRoom`.
*   **`Login`**: Gestiona la autenticación con Firebase Auth. Incluye validaciones, manejo de errores y selección de idioma inicial.
*   **`Profile`**: Permite al usuario gestionar su identidad. Aquí se realizan las escrituras a Firestore para actualizar datos públicos (Avatar, Nombre).

---

## 🚀 Guía de Configuración e Instalación

### Prerrequisitos
- Node.js (v18+)
- npm o yarn
- Una cuenta de Google para Firebase

### 1. Configuración de Firebase

1.  Ve a [Firebase Console](https://console.firebase.google.com/) y crea un nuevo proyecto.
2.  **Authentication**: Habilita **Email/Password**.
3.  **Firestore Database**: Crea una base de datos.
    *   **Reglas**:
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
4.  **Realtime Database**: Crea una base de datos.
    *   **Reglas**:
        ```json
        {
          "rules": {
            "messages": {
              "$userId": {
                ".read": "auth != null && auth.uid === $userId",
                ".write": "auth != null",
                "$messageId": {
                  ".validate": "newData.hasChildren(['content', 'senderId', 'timestamp'])"
                }
              }
            }
          }
        }
        ```
5.  **Obtener Credenciales**: Copia la configuración de la Web App desde la consola.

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
    ```bash
    cp .env.example .env
    ```
    Edita `.env` con tus credenciales de Firebase.

4.  **Ejecutar Servidor**
    ```bash
    npm run dev
    ```

5.  **Inicialización (Primer Usuario)**
    Para crear el primer usuario administrador, navega a la ruta `/seed` (ej. `http://localhost:5173/seed`). Esto reseteará los usuarios de prueba y creará un admin por defecto si es necesario.
    *Nota: Elimina o protege esta ruta en producción.*

## 📦 Despliegue

### Vercel (Recomendado)
1.  Instala Vercel CLI: `npm i -g vercel`
2.  Ejecuta `vercel` en la raíz.
3.  Configura las variables de entorno en el dashboard de Vercel.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.
