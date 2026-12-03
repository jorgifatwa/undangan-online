/**
 * Login Google bersifat OPSIONAL: aktif hanya bila AUTH_GOOGLE_ID & AUTH_GOOGLE_SECRET
 * diisi. Tanpa itu admin masuk dengan email + kata sandi (pnpm admin:create).
 * Aman untuk Edge runtime (hanya membaca process.env).
 */
export const googleAuthEnabled = () =>
  Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
