import CryptoJS from 'crypto-js';

type EncryptableData = Record<string, any>;

/**
 * Encrypts the given data using AES encryption (ECB + PKCS7).
 * @param data - The data to encrypt.
 * @param secretKey - The secret key used for encryption.
 * @returns The encrypted string or null if an error occurs.
 */
export const encryptData = (
  data: EncryptableData,
  secretKey: string
): string | null => {
  if (!secretKey) {
    console.error("Secret key is required for encryption");
    return null;
  }

  try {
    const stringifiedData = JSON.stringify(data);

    const encryptedData = CryptoJS.AES.encrypt(stringifiedData, secretKey, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    }).toString();

    return encryptedData;
  } catch (error: any) {
    console.error("Error during encryption:", error?.message || error);
    return null;
  }
};

/**
 * Decrypts the given encrypted string using AES decryption (ECB + PKCS7).
 * @param encryptedData - The encrypted string to decrypt.
 * @param secretKey - The secret key used for decryption.
 * @returns The decrypted object or null if an error occurs.
 */
export const decryptData = (
  encryptedData: string,
  secretKey: string
): EncryptableData | null => {
  if (!encryptedData || !secretKey) {
    console.error("Encrypted data and secret key are required for decryption");
    return null;
  }

  try {
    const cipherText = CryptoJS.enc.Base64.parse(encryptedData);

    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: cipherText } as any,
      secretKey,
      {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7,
      }
    );

    const decryptedString = CryptoJS.enc.Utf8.stringify(decrypted);

    if (!decryptedString || decryptedString.trim() === "") {
      console.error("Decrypted string is empty or invalid:", decryptedString);
      return null;
    }

    return JSON.parse(decryptedString) as EncryptableData;
  } catch (error: any) {
    console.error("Error during decryption:", error?.message || error);
    return null;
  }
};
