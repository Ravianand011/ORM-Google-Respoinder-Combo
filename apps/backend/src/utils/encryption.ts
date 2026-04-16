import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-32-char-key-change-me!!';

export const encrypt = (data: object): string => {
  const jsonString = JSON.stringify(data);
  const encrypted = CryptoJS.AES.encrypt(jsonString, ENCRYPTION_KEY).toString();
  return encrypted;
};

export const decrypt = (encryptedData: string): object => {
  const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
  const jsonString = bytes.toString(CryptoJS.enc.Utf8);
  return JSON.parse(jsonString);
};

export const encryptCredential = (data: {
  email?: string;
  password?: string;
  accessToken?: string;
  refreshToken?: string;
  accountId?: string;
}): string => {
  return encrypt(data);
};

export const decryptCredential = (encryptedData: string): {
  email?: string;
  password?: string;
  accessToken?: string;
  refreshToken?: string;
  accountId?: string;
} => {
  return decrypt(encryptedData) as any;
};