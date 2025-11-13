import axios from 'axios';

// Usa la misma idea que en el frontend web, pero adaptada a Expo
// Cambia EXPO_PUBLIC_API_URL en un .env si quieres apuntar a otro backend
// En el frontend web se usa por defecto http://localhost:3001/api, mantenemos lo mismo aquí.
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';

export async function loginApi({ email, password }) {
  const response = await axios.post(`${API_BASE_URL}/auth/login`, {
    email,
    password,
  });
  return response.data;
}

export async function registerApi({
  name,
  email,
  password,
  institution_id,
  privacyConsent,
  termsAccepted,
}) {
  const response = await axios.post(`${API_BASE_URL}/auth/register`, {
    name,
    email,
    password,
    role: 'student',
    institution_id,
    privacyConsent,
    termsAccepted,
  });
  return response.data;
}

export async function forgotPasswordSimpleApi({ email }) {
  const response = await axios.post(`${API_BASE_URL}/auth/forgot-password-simple`, {
    email,
  });
  return response.data;
}
