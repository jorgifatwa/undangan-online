import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

import { NOT_ADMIN_ERROR, canUseDashboard, isAdminEmail } from "@/lib/admin-access";
import { googleAuthEnabled } from "@/lib/auth/google";

/**
 * Konfigurasi Auth.js yang AMAN untuk Edge runtime (dipakai middleware).
 * Jangan impor Prisma / bcrypt di sini — itu ada di src/auth.ts.
 */
export const authConfig = {
  pages: {
    signIn: "/masuk",
    error: "/masuk",
  },
  // JWT wajib agar provider Credentials (email/password) bisa dipakai nanti,
  // dan agar middleware bisa membaca session tanpa query database.
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: googleAuthEnabled()
    ? [
        Google({
          // Email Google sudah terverifikasi, jadi aman menautkan ke akun
          // email/password yang memakai alamat sama.
          allowDangerousEmailAccountLinking: true,
        }),
      ]
    : [],
  callbacks: {
    /**
     * Model jasa: hanya email admin (ADMIN_EMAILS) yang boleh masuk. Ditolak
     * SEBELUM akun dibuat, jadi email lain tidak pernah tersimpan.
     */
    signIn({ user, account }) {
      if (canUseDashboard(user?.email, user?.role)) return true;
      // Akun pembeli (dibuat admin) — hanya lewat email/kata sandi.
      if (account?.provider === "credentials" && user?.role === "CUSTOMER") return true;
      return `/masuk?error=${NOT_ADMIN_ERROR}`;
    },
    /** Dipanggil middleware: tentukan rute mana yang butuh login. */
    authorized({ auth, request: { nextUrl } }) {
      const p = nextUrl.pathname;
      if (p.startsWith("/dashboard"))
        return Boolean(auth?.user) && canUseDashboard(auth?.user?.email, auth?.user?.role);
      if (p === "/akun" || p.startsWith("/akun/")) return auth?.user?.role === "CUSTOMER";
      return true;
    },
    jwt({ token, user }) {
      // `user` hanya ada saat login pertama; simpan id & role ke token.
      if (user?.id) {
        token.id = user.id;
        token.role = isAdminEmail(user.email) ? "ADMIN" : (user.role ?? "USER");
      }
      return token;
    },
    session({ session, token }) {
      // Narrowing eksplisit: tipe JWT di next-auth beta tidak selalu ter-augment.
      if (typeof token.id === "string") session.user.id = token.id;
      session.user.role =
        token.role === "ADMIN" ? "ADMIN" : token.role === "CUSTOMER" ? "CUSTOMER" : "USER";
      return session;
    },
  },
} satisfies NextAuthConfig;
