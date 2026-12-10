"use client";

import { Check as CheckIcon, Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { z } from "zod";

import { EmailSuggestion } from "@/components/forms/EmailSuggestion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/lib/site";

import { checkSlugAction, confirmClaimAction } from "../actions";

/** Versi klien slugify (sama aturannya dengan lib/invitations/slug.ts). */
function toSlug(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

type Login = { email: string; password: string; emailSent: boolean };

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2">
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="truncate font-mono text-base font-semibold">{value}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          void navigator.clipboard?.writeText(value).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? <CheckIcon /> : <Copy />}
        {copied ? "Tersalin" : "Salin"}
      </Button>
    </div>
  );
}

type Check =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "ok"; slug: string }
  | { kind: "bad"; message: string };

/**
 * Langkah terakhir link khusus: pilih alamat (domain/{nama}) + cek
 * ketersediaan → modal konfirmasi → undangan tayang & tema terkunci.
 */
export function ClaimConfirm({
  invitationId,
  expiresAt,
  flushSave,
  loginEmail,
  defaultEmail,
}: {
  invitationId: string;
  expiresAt: string;
  flushSave: () => Promise<boolean>;
  /** Akun login yang sudah ada (pesanan website); null = email wajib diisi. */
  loginEmail: string | null;
  defaultEmail: string;
}) {
  const router = useRouter();
  const form = useFormContext();
  const suggested = useMemo(() => {
    const v = form.getValues() as {
      bride?: { nickname?: string; fullName?: string };
      groom?: { nickname?: string; fullName?: string };
      celebrant?: { nickname?: string; name?: string };
    };
    const raw = v.bride
      ? `${v.bride.nickname || v.bride.fullName || ""} ${v.groom?.nickname || v.groom?.fullName || ""}`
      : v.celebrant?.nickname || v.celebrant?.name || "";
    const s = toSlug(raw);
    return s.startsWith("mempelai") ? "" : s;
  }, [form]);
  const [slug, setSlug] = useState(suggested);
  const [check, setCheck] = useState<Check>({ kind: "idle" });
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState(defaultEmail);
  const [login, setLogin] = useState<Login | null>(null);
  const cleanEmail = email.trim().toLowerCase();
  // aturan sama dengan server (zod) agar tombol tidak aktif untuk email yang nanti ditolak
  const emailOk = !!loginEmail || z.email().safeParse(cleanEmail).success;
  const seq = useRef(0);

  useEffect(() => {
    const s = slug.trim().toLowerCase();
    if (!s) {
      setCheck({ kind: "idle" });
      return;
    }
    setCheck({ kind: "checking" });
    const n = ++seq.current;
    const t = window.setTimeout(async () => {
      const r = await checkSlugAction(invitationId, s).catch(() => null);
      if (n !== seq.current) return;
      if (!r || !r.ok) setCheck({ kind: "bad", message: r?.error ?? "Gagal memeriksa alamat." });
      else if (r.available) setCheck({ kind: "ok", slug: r.slug });
      else setCheck({ kind: "bad", message: r.message ?? "Alamat tidak tersedia." });
    }, 450);
    return () => window.clearTimeout(t);
  }, [slug, invitationId]);

  const host = siteConfig.appUrl.replace(/^https?:\/\//, "");
  const deadline = new Date(expiresAt).toLocaleDateString("id-ID", { dateStyle: "long" });

  const confirm = async () => {
    if (check.kind !== "ok" || !emailOk) return;
    setBusy(true);
    setError(null);
    const saved = await flushSave();
    if (!saved) {
      setBusy(false);
      setError("Masih ada isian yang belum tersimpan/valid. Periksa langkah sebelumnya.");
      return;
    }
    const r = await confirmClaimAction(
      invitationId,
      check.slug,
      loginEmail ? undefined : cleanEmail,
    ).catch(() => null);
    if (!r || !r.ok) {
      setBusy(false);
      setError(r?.error ?? "Gagal mengonfirmasi. Coba lagi.");
      return;
    }
    if (r.login) {
      // tampilkan data login sekali; halaman dimuat ulang setelah ditutup
      setModal(false);
      setLogin(r.login);
      return;
    }
    router.refresh();
  };

  return (
    <section className="space-y-6">
      <p className="text-muted-foreground text-sm leading-relaxed">
        Semua isian sudah tersimpan. Periksa pratinjau, lalu pilih alamat undangan. Link ini berlaku
        sampai {deadline}; bila belum dikonfirmasi sampai tanggal itu, data dihapus otomatis.
      </p>
      <div className="grid gap-2">
        <Label htmlFor="claim-slug">Alamat undangan</Label>
        <div className="border-input focus-within:ring-ring/40 flex items-center overflow-hidden rounded-lg border bg-transparent text-sm focus-within:ring-[3px]">
          <span className="text-muted-foreground bg-muted/60 border-r px-3 py-2">{host}/</span>
          <input
            id="claim-slug"
            value={slug}
            onChange={(e) =>
              setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/-{2,}/g, "-"))
            }
            placeholder="nama-kalian"
            maxLength={40}
            className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none"
            autoComplete="off"
          />
        </div>
        <p
          role="status"
          className={
            check.kind === "ok"
              ? "text-xs text-emerald-700"
              : check.kind === "bad"
                ? "text-destructive text-xs"
                : "text-muted-foreground text-xs"
          }
        >
          {check.kind === "idle" && "Huruf kecil, angka & tanda hubung, 3–40 karakter."}
          {check.kind === "checking" && "Memeriksa…"}
          {check.kind === "ok" && `✓ ${host}/${check.slug} tersedia`}
          {check.kind === "bad" && check.message}
        </p>
      </div>
      {loginEmail ? (
        <p className="bg-muted/60 rounded-lg px-3 py-2 text-sm">
          Akun login Anda: <strong>{loginEmail}</strong> (kata sandi sudah dikirim ke email
          tersebut).
        </p>
      ) : (
        <div className="grid gap-2">
          <Label htmlFor="claim-email">Email untuk akun login</Label>
          <Input
            id="claim-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="nama@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <EmailSuggestion value={email} onAccept={setEmail} />
          <p className="text-muted-foreground text-xs">
            Dipakai untuk masuk dan mengelola tamu, ucapan & RSVP setelah undangan tayang. Data
            login dikirim ke email ini — pastikan benar.
          </p>
        </div>
      )}
      <Button
        type="button"
        size="lg"
        className="h-11 w-full"
        disabled={check.kind !== "ok" || !emailOk}
        onClick={() => setModal(true)}
      >
        Konfirmasi undangan
      </Button>

      <Dialog open={modal} onOpenChange={(o) => !busy && setModal(o)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl font-normal">
              Tayangkan undangan?
            </DialogTitle>
            <DialogDescription>Periksa sekali lagi sebelum melanjutkan.</DialogDescription>
          </DialogHeader>
          <ul className="text-muted-foreground list-disc space-y-1.5 pl-5 text-sm">
            <li>
              Undangan langsung bisa dibuka di{" "}
              <strong className="text-foreground">
                {host}/{check.kind === "ok" ? check.slug : ""}
              </strong>
              .
            </li>
            <li>
              <strong className="text-foreground">Tema terkunci</strong> — tidak bisa diganti lagi.
            </li>
            <li>Isi undangan masih bisa diubah selama masa aktif.</li>
            {loginEmail && (
              <li>
                Kelola tamu & ucapan dengan akun{" "}
                <strong className="text-foreground">{loginEmail}</strong>.
              </li>
            )}
          </ul>
          {!loginEmail && (
            <div className="bg-muted/60 rounded-xl px-4 py-3 text-sm">
              <p className="text-muted-foreground">Data login akan dikirim ke</p>
              <p className="text-foreground my-1 text-lg font-semibold break-all">{cleanEmail}</p>
              <p className="text-muted-foreground">
                Sudah benar? Salah email = data login tidak sampai.
              </p>
            </div>
          )}
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={() => setModal(false)}>
              {loginEmail ? "Periksa lagi" : "Ubah"}
            </Button>
            <Button disabled={busy} onClick={() => void confirm()}>
              {busy ? "Menayangkan…" : "Ya, tayangkan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!login} onOpenChange={(o) => !o && router.refresh()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl font-normal">
              Undangan sudah tayang 🎉
            </DialogTitle>
            <DialogDescription>
              Simpan data login ini untuk mengelola tamu, ucapan & RSVP.
            </DialogDescription>
          </DialogHeader>
          {login && (
            <div className="space-y-2">
              <CopyRow label="Email" value={login.email} />
              <CopyRow label="Kata sandi" value={login.password} />
              <p className="text-muted-foreground text-xs">
                {login.emailSent
                  ? "Data ini juga sudah dikirim ke email Anda."
                  : "Email gagal dikirim — salin atau screenshot data ini sekarang."}{" "}
                Kata sandi hanya ditampilkan sekali di sini.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => router.refresh()}>Saya sudah menyimpannya</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
