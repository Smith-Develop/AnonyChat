import CryptoJS from 'crypto-js';

// Derive a key from the user's password using PBKDF2
// In a real scenario, we might use a random salt stored locally, 
// but for simplicity here we might use a consistent salt or the user's ID if we want portability (careful with security).
// BETTER: The user's "encryption password" should be separate from auth or derived carefully.
// Requirement: "Key derived from user password and never leaves device".

export const deriveKey = (password: string, salt: string) => {
    return CryptoJS.PBKDF2(password, salt, {
        keySize: 256 / 32,
        iterations: 1000
    }).toString();
};

export const encryptMessage = (message: string, secretKey: string): string => {
    return CryptoJS.AES.encrypt(message, secretKey).toString();
};

export const decryptMessage = (ciphertext: string, secretKey: string): string => {
    try {
        const bytes = CryptoJS.AES.decrypt(ciphertext, secretKey);
        return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
        console.error("Decryption failed:", error);
        return "[Decryption Error]";
    }
};
