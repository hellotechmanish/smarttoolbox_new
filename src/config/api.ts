// src/config/api.ts

// Detecta la URL base del .env, si no existe usa la de desarrollo por defecto
const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const VIDEO_API = {
  AUDIO: `${BASE_URL}/api/video/to-audio`,
  CONVERT: `${BASE_URL}/api/video/convert`,
  COMPRESS: `${BASE_URL}/api/video/compress`,
};
