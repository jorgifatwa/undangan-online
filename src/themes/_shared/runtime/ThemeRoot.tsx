"use client";

import { AnimatePresence, MotionConfig } from "framer-motion";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { resolveSections } from "@/schemas/sections";

import { tierGalleryLimit } from "../../tiers";
import type { ThemeDefinition, ThemeProps } from "../../types";
import { ThemeAssetsProvider } from "../assets";
import { DEFAULT_SECTIONS, DefaultCover } from "../sections";
import { AudioProvider, useAudio } from "./audio";
import {
  CheckinButton,
  CheckinOpenProvider,
  CheckinPassDialog,
  useCheckinDialog,
} from "./CheckinPass";
import { GuestbookProvider } from "./guestbook";
import { InvitationContext, type InvitationContextValue } from "./context";
import { FloatingMusicButton } from "./FloatingMusicButton";
import { detectLowEndDevice } from "./lite";
import "./runtime.css";

interface ThemeRootProps extends ThemeProps {
  theme: ThemeDefinition;
}

/**
 * Akar setiap undangan. Menangani hal yang SAMA untuk semua tema:
 * token warna varian, font tema, kolom 440px + latar desktop, cover → buka,
 * musik (mulai hanya setelah "Buka Undangan"), mode ringan, reduced motion,
 * jeda animasi saat tab tidak aktif, dan urutan section.
 */
export function ThemeRoot(rawProps: ThemeRootProps) {
  const { theme, features } = rawProps;
  const { manifest } = theme;

  // Galeri dipotong ke batas kelas tema (+ add-on): undangan yang pindah ke
  // tema Basic dengan foto lebih banyak hanya menampilkan foto-foto pertama.
  const limit = features ? features.galleryLimit : tierGalleryLimit(manifest.tier);
  const raw = rawProps.invitation;
  const invitation = useMemo(
    () =>
      raw.data.gallery.length > limit
        ? ({
            ...raw,
            data: { ...raw.data, gallery: raw.data.gallery.slice(0, limit) },
          } as typeof raw)
        : raw,
    [raw, limit],
  );
  const props = { ...rawProps, invitation };

  const tracks = useMemo(() => {
    const own = invitation.data.music?.tracks ?? [];
    if (own.length > 0) return own;
    return manifest.defaultMusic ? [manifest.defaultMusic] : [];
  }, [invitation.data.music, manifest.defaultMusic]);

  return (
    <AudioProvider tracks={tracks}>
      <ThemeRootInner {...props} />
    </AudioProvider>
  );
}

function ThemeRootInner({
  theme,
  invitation,
  variantId,
  features,
  guestName,
  wishName,
  forceLite = false,
  preview = false,
  startOpened = false,
  wishes = [],
  guestbook,
  checkinDemo = false,
}: ThemeRootProps) {
  const { manifest } = theme;
  const audio = useAudio();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const variant = manifest.variants.find((v) => v.id === variantId) ?? manifest.variants[0];
  const sections = useMemo(
    () =>
      resolveSections(
        invitation,
        manifest.sections,
        features,
        manifest.lockedSections,
        manifest.sectionOrder,
      ),
    [invitation, manifest.sections, features, manifest.lockedSections, manifest.sectionOrder],
  );
  const hasCover = sections.includes("cover");
  const [opened, setOpened] = useState(startOpened || !hasCover);

  // Mode ringan: deteksi di client (SSR selalu mode normal kecuali dipaksa).
  const [detectedLite, setDetectedLite] = useState(false);
  useEffect(() => {
    const { lite } = detectLowEndDevice();
    if (lite) setDetectedLite(true);
  }, []);
  const lite = forceLite || detectedLite;

  // Jeda semua animasi CSS saat tab tidak aktif.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const sync = () => el.toggleAttribute("data-inv-hidden", document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  // Tema dengan prepareBehindCover: isi undangan dirender di balik cover saat
  // browser menganggur (setelah cover tampil & interaktif), sebagai transisi
  // React yang bisa diinterupsi ketukan tamu. Saat cover dibuka, yang tersisa
  // hanya animasinya — tidak ada render besar di tengah animasi pintu.
  const [prepared, setPrepared] = useState(false);
  const prepareBehindCover = theme.prepareBehindCover === true;
  useEffect(() => {
    if (!prepareBehindCover || opened || prepared) return;
    const run = () => startTransition(() => setPrepared(true));
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    // Safari < 18 belum punya requestIdleCallback
    const t = setTimeout(run, 1200);
    return () => clearTimeout(t);
  }, [prepareBehindCover, opened, prepared]);
  const showSections = opened || prepared;

  // Isi yang disiapkan disembunyikan (visibility) sampai sentuhan PERTAMA tamu:
  // LCP Chrome berhenti dihitung saat input pertama, jadi setelah itu isi boleh
  // di-paint di balik cover — sebelum animasi pembuka berjalan, bukan di tengahnya.
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!prepareBehindCover || touched || opened) return;
    const on = () => setTouched(true);
    const opts = { capture: true, once: true, passive: true } as const;
    window.addEventListener("pointerdown", on, opts);
    window.addEventListener("keydown", on, opts);
    return () => {
      window.removeEventListener("pointerdown", on, opts);
      window.removeEventListener("keydown", on, opts);
    };
  }, [prepareBehindCover, touched, opened]);

  // Kunci scroll halaman selama cover tampil.
  useEffect(() => {
    if (opened) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [opened]);

  // Penanda performa: cover/halaman pertama siap (dibaca scripts/perf.ts).
  useEffect(() => {
    performance.mark("inv-ready");
    rootRef.current?.setAttribute("data-inv-ready", "");
  }, []);

  const startMusic = useCallback(() => {
    if (invitation.data.music?.autoplay !== false) audio.play();
  }, [audio, invitation.data.music?.autoplay]);

  const handleOpen = useCallback(() => {
    // Dipanggil dari gesture tamu → browser mengizinkan audio diputar.
    if (invitation.data.music?.autoplay !== false) audio.play();
    window.scrollTo(0, 0);
    setOpened(true);
  }, [audio, invitation.data.music?.autoplay]);

  // Toast sederhana bergaya tema (salin rekening, kirim ucapan, dll.).
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2600);
  }, []);

  // Buku Tamu Digital (add-on): QR check-in tamu, hanya di halaman publik.
  //  Pratinjau ?checkin=1: tamu contoh, QR berisi link undangan contoh (/checkin/demo memindainya).
  const checkin = useMemo(() => {
    if (!preview && guestbook?.checkin) return { slug: guestbook.slug, info: guestbook.checkin };
    if (!preview || !checkinDemo) return null;
    const name = guestName ?? "Tamu Contoh";
    const key = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-demo`;
    return { slug: "contoh", info: { pass: { name, key }, groupKey: null } };
  }, [preview, guestbook, checkinDemo, guestName]);
  const checkinDialog = useCheckinDialog();
  const openCheckin = checkinDialog.open;
  const offerCheckin = useCallback(
    (name: string) => {
      if (!checkin) return;
      // beri waktu ucapan terima kasih tema tampil dulu
      window.setTimeout(
        () =>
          openCheckin({
            intro:
              "Terima kasih sudah mengonfirmasi kehadiran. Simpan QR ini untuk check-in di lokasi acara.",
            name,
          }),
        1200,
      );
    },
    [checkin, openCheckin],
  );
  // Tombol "QR Check-in" di dalam section tema (null = add-on tidak aktif).
  const openFromSection = useMemo(
    () => (checkin ? () => openCheckin() : null),
    [checkin, openCheckin],
  );

  const ctx = useMemo<InvitationContextValue>(
    () => ({
      inv: invitation,
      manifest,
      variant,
      guestName,
      wishName: wishName === undefined ? guestName : wishName,
      preview,
      lite,
      opened,
      wishes,
      showToast,
      sections,
    }),
    [
      invitation,
      manifest,
      variant,
      guestName,
      wishName,
      preview,
      lite,
      opened,
      wishes,
      showToast,
      sections,
    ],
  );

  const Cover = theme.Cover ?? DefaultCover;
  const MusicControl = theme.MusicControl ?? FloatingMusicButton;
  const { Ambient, Backdrop } = theme;

  return (
    <InvitationContext.Provider value={ctx}>
      <ThemeAssetsProvider assets={theme.assets}>
        <GuestbookProvider
          slug={guestbook?.slug ?? null}
          live={!!guestbook && !preview}
          initialWishes={wishes}
          initialStats={guestbook?.stats}
          guestKey={guestbook?.guestKey ?? null}
          onAttend={checkin ? offerCheckin : undefined}
        >
          <CheckinOpenProvider value={openFromSection}>
            <MotionConfig reducedMotion="user">
              <div
                ref={rootRef}
                data-inv-root
                data-theme={manifest.id}
                data-variant={variant.id}
                data-lite={lite ? "" : undefined}
                className={theme.fontClassName}
                style={variant.tokens as React.CSSProperties}
              >
                <div className="inv-backdrop" aria-hidden>
                  {Backdrop && <Backdrop />}
                </div>

                <main
                  className="inv-column"
                  // disiapkan di balik cover: belum boleh disentuh/dibaca pembaca layar
                  aria-hidden={!opened || undefined}
                  inert={!opened || undefined}
                  // Disiapkan tapi belum di-paint sampai tamu menyentuh layar: gambar di
                  // balik cover tidak boleh jadi kandidat LCP (Chrome tak menghitung oklusi).
                  style={!opened && !touched ? { visibility: "hidden" } : undefined}
                >
                  {showSections &&
                    sections
                      .filter((id) => id !== "cover")
                      .map((id) => {
                        const Section =
                          theme.sections?.[id as Exclude<typeof id, "cover">] ??
                          DEFAULT_SECTIONS[id];
                        return Section ? <Section key={id} /> : null;
                      })}
                </main>

                {/* Lapisan tetap di atas kolom: efek, kontrol musik, toast, cover. */}
                <div className="inv-fixed-column pointer-events-none z-40">
                  {Ambient && <Ambient opened={opened} />}
                  {opened && <MusicControl />}
                  {opened && checkin && <CheckinButton onClick={() => openCheckin()} />}
                  <AnimatePresence>
                    {toast && (
                      <div
                        key={toast.id}
                        role="status"
                        className="absolute top-4 left-1/2 max-w-[90%] -translate-x-1/2 rounded-full px-4 py-2 text-center text-sm shadow-lg"
                        style={{
                          background: "var(--inv-surface-text)",
                          color: "var(--inv-surface)",
                        }}
                      >
                        {toast.message}
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                {checkin && checkinDialog.state && (
                  <CheckinPassDialog
                    slug={checkin.slug}
                    info={checkin.info}
                    intro={checkinDialog.state.intro}
                    suggestedName={checkinDialog.state.name}
                    skin={theme.checkin}
                    onClose={checkinDialog.close}
                  />
                )}

                <AnimatePresence>
                  {!opened && (
                    <div key="cover" className="inv-fixed-column z-50" data-inv-cover>
                      <Cover
                        onOpen={handleOpen}
                        startMusic={startMusic}
                        firstSection={sections.find((s) => s !== "cover") ?? null}
                      />
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </MotionConfig>
          </CheckinOpenProvider>
        </GuestbookProvider>
      </ThemeAssetsProvider>
    </InvitationContext.Provider>
  );
}
