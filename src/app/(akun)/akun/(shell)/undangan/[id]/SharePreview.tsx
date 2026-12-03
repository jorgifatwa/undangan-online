"use client";

import { Eye, Info, Send } from "lucide-react";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  autoTitle,
  metaDescription,
  metaTitle,
  waLink,
  type ShareInfo,
} from "@/lib/invitations/share";
import { guestLink } from "@/lib/site";
import type { SharePreview as SharePreviewCfg } from "@/schemas/common";

import { ShareSettings } from "./ShareSettings";

/**
 * "Pratinjau saat dibagikan": tiruan tampilan link undangan di WhatsApp (besar &
 * kecil), Telegram, Facebook, dan Instagram — memakai gambar pratinjau asli
 * (/{slug}/og), judul & deskripsi yang sama dengan metadata halaman undangan.
 * Tampilan kecil memakai potongan persegi tengah, persis seperti sebagian HP.
 */
export function SharePreview({
  invitationId,
  slug,
  ogBase,
  initialVersion,
  initial,
  info,
  live,
  canEdit,
}: {
  invitationId: string;
  slug: string;
  /** URL gambar pratinjau tanpa versi: {APP_URL}/{slug}/og */
  ogBase: string;
  initialVersion: string;
  initial: SharePreviewCfg | null;
  info: ShareInfo;
  live: boolean;
  /** Masa ubah data masih berlaku → boleh mengatur pratinjau. */
  canEdit: boolean;
}) {
  const [guest, setGuest] = useState("Budi");
  const [imgOk, setImgOk] = useState(true);
  const [version, setVersion] = useState(initialVersion);
  const [custom, setCustom] = useState<ShareInfo["custom"]>(info.custom);
  const onChange = useCallback((c: { title?: string; description?: string }) => setCustom(c), []);
  const onSaved = useCallback((v: string) => {
    setVersion(v);
    setImgOk(true);
  }, []);
  const view: ShareInfo = { ...info, custom };
  const ogImage = `${ogBase}?v=${version}`;
  const title = metaTitle(view);
  const desc = metaDescription(view, guest.trim() || null);
  const link = guestLink(slug, guest.trim() || null);
  const domain = (() => {
    try {
      return new URL(link).host;
    } catch {
      return "";
    }
  })();

  const img = (cls: string, square = false) =>
    imgOk ? (
      // eslint-disable-next-line @next/next/no-img-element -- gambar og asli, ukuran tetap
      <img
        src={ogImage}
        alt=""
        onError={() => setImgOk(false)}
        className={`${cls} object-cover ${square ? "object-center" : ""}`}
      />
    ) : (
      <div className={`${cls} bg-muted text-muted-foreground grid place-items-center text-xs`}>
        Gambar belum tersedia
      </div>
    );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="bg-background/70 rounded-full"
          data-testid="share-preview"
        >
          <Eye /> Pratinjau saat dibagikan
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-normal">
            Pratinjau saat dibagikan
          </DialogTitle>
          <DialogDescription>
            Begini kira-kira link undangan Anda tampil di aplikasi chat & media sosial.
          </DialogDescription>
        </DialogHeader>

        {!live && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-950">
            Undangan belum tayang — pratinjau di aplikasi baru muncul setelah undangan dikonfirmasi.
          </p>
        )}

        <div className="grid gap-6 md:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          <div className="md:border-r md:pr-6">
            {canEdit ? (
              <ShareSettings
                invitationId={invitationId}
                initial={initial}
                autoTitle={autoTitle(info)}
                onChange={onChange}
                onSaved={onSaved}
              />
            ) : (
              <p className="text-muted-foreground rounded-lg bg-neutral-100 px-3 py-2 text-xs">
                Masa ubah data sudah berakhir — pratinjau tidak bisa diatur lagi. Hubungi admin bila
                perlu perubahan.
              </p>
            )}
          </div>
          <div className="min-w-0 space-y-4">
            <label className="grid gap-1.5 text-sm">
              <span className="text-muted-foreground text-xs">
                Contoh nama tamu (link personal)
              </span>
              <Input value={guest} onChange={(e) => setGuest(e.target.value)} maxLength={60} />
            </label>

            <Tabs defaultValue="wa" className="gap-4">
              <TabsList className="flex h-auto w-full flex-wrap justify-start">
                <TabsTrigger value="wa">WhatsApp</TabsTrigger>
                <TabsTrigger value="wa-kecil">WhatsApp (kecil)</TabsTrigger>
                <TabsTrigger value="tg">Telegram</TabsTrigger>
                <TabsTrigger value="fb">Facebook</TabsTrigger>
                <TabsTrigger value="ig">Instagram</TabsTrigger>
              </TabsList>

              {/* WhatsApp besar: iPhone, WhatsApp Web/desktop, Android terbaru */}
              <TabsContent value="wa">
                <ChatBg dark>
                  <div className="ml-auto w-full max-w-[380px] overflow-hidden rounded-lg rounded-tr-none bg-[#005c4b] p-1 text-[#e9edef] shadow">
                    <div className="overflow-hidden rounded-md bg-[#025144]">
                      {img("aspect-[1200/630] w-full")}
                      <div className="space-y-0.5 px-2.5 py-2">
                        <p className="line-clamp-2 text-[13px] font-semibold">{title}</p>
                        <p className="line-clamp-2 text-[12px] text-[#c4cfd3]">{desc}</p>
                        <p className="text-[11px] text-[#8fa4ab]">{domain}</p>
                      </div>
                    </div>
                    <p className="px-1.5 pt-1.5 pb-0.5 text-[13px] break-all text-[#53bdeb]">
                      {link}
                    </p>
                  </div>
                </ChatBg>
                <Note>
                  Tampilan besar: iPhone, WhatsApp Web/desktop, dan sebagian besar Android terbaru.
                </Note>
              </TabsContent>

              {/* WhatsApp kecil: sebagian Android, WhatsApp lama, mode hemat data */}
              <TabsContent value="wa-kecil">
                <ChatBg>
                  <div className="ml-auto w-full max-w-[340px] overflow-hidden rounded-lg rounded-tr-none bg-[#d9fdd3] p-1 text-[#111b21] shadow">
                    <div className="flex gap-2 overflow-hidden rounded-md bg-[#cfe9c6]">
                      <div className="size-[72px] shrink-0 overflow-hidden">
                        {img("h-full w-full", true)}
                      </div>
                      <div className="min-w-0 py-1.5 pr-2">
                        <p className="line-clamp-1 text-[13px] font-semibold">{title}</p>
                        <p className="line-clamp-2 text-[12px] text-[#54656f]">{desc}</p>
                        <p className="text-[11px] text-[#667781]">{domain}</p>
                      </div>
                    </div>
                    <p className="px-1.5 pt-1.5 pb-0.5 text-[13px] break-all text-[#027eb5]">
                      {link}
                    </p>
                  </div>
                </ChatBg>
                <Note>
                  Sebagian HP Android, WhatsApp versi lama, atau mode hemat data hanya menampilkan
                  gambar kecil persegi (bagian tengah). Gambar undangan Anda dirancang agar foto,
                  nama, dan tanggal tetap terlihat di potongan ini.
                </Note>
              </TabsContent>

              <TabsContent value="tg">
                <ChatBg tg>
                  <div className="ml-auto w-full max-w-[380px] rounded-2xl rounded-br-sm bg-[#effdde] p-2.5 text-[#000] shadow">
                    <p className="text-[14px] break-all text-[#168acd]">{link}</p>
                    <div className="mt-1.5 border-l-[3px] border-[#4fae4e] pl-2">
                      <p className="text-[13px] font-semibold text-[#4fae4e]">{domain}</p>
                      <p className="text-[13px] font-semibold">{title}</p>
                      <p className="line-clamp-3 text-[13px]">{desc}</p>
                      <div className="mt-1.5 overflow-hidden rounded-md">
                        {img("aspect-[1200/630] w-full")}
                      </div>
                    </div>
                  </div>
                </ChatBg>
              </TabsContent>

              <TabsContent value="fb">
                <div className="mx-auto max-w-[460px] overflow-hidden rounded-lg border bg-white text-[#050505] shadow-sm">
                  {img("aspect-[1200/630] w-full")}
                  <div className="bg-[#f0f2f5] px-3 py-2.5">
                    <p className="text-[12px] text-[#65676b] uppercase">{domain}</p>
                    <p className="line-clamp-2 text-[15px] leading-snug font-semibold">{title}</p>
                    <p className="line-clamp-1 text-[13px] text-[#65676b]">{desc}</p>
                  </div>
                </div>
                <Note>Facebook & Messenger menampilkan gambar besar dengan judul di bawahnya.</Note>
              </TabsContent>

              <TabsContent value="ig">
                <div className="mx-auto max-w-[360px] rounded-2xl border bg-white p-3 shadow-sm">
                  <div className="ml-auto w-fit max-w-[90%] rounded-2xl bg-[#3797f0] px-3 py-2 text-[14px] break-all text-white">
                    {link}
                  </div>
                  <div className="mt-1 ml-auto w-[78%] overflow-hidden rounded-2xl border">
                    {img("aspect-[1200/630] w-full")}
                    <div className="px-3 py-2">
                      <p className="line-clamp-1 text-[13px] font-semibold">{title}</p>
                      <p className="text-[11px] text-[#737373]">{domain}</p>
                    </div>
                  </div>
                </div>
                <Note>
                  DM Instagram kadang hanya menampilkan link tanpa gambar, tergantung versi
                  aplikasi. Bio & Story tidak menampilkan pratinjau.
                </Note>
              </TabsContent>
            </Tabs>

            <div className="bg-muted/50 space-y-2 rounded-xl p-3 text-xs">
              <p className="flex items-center gap-1.5 font-medium">
                <Info className="size-3.5" /> Kenapa bisa berbeda di tiap HP?
              </p>
              <ul className="text-muted-foreground list-disc space-y-1 pl-4">
                <li>
                  Pratinjau dibuat oleh aplikasi di HP pengirim — tunggu gambar muncul dulu sebelum
                  menekan kirim.
                </li>
                <li>
                  Aplikasi menyimpan pratinjau lama untuk link yang sama. Setelah mengganti foto
                  sampul, link baru yang dikirim memakai gambar terbaru.
                </li>
                <li>Sinyal lemah atau mode hemat data bisa membuat gambar tidak dimuat.</li>
              </ul>
              <Button
                asChild
                size="sm"
                className="mt-1 bg-[#1f9d55] text-white hover:bg-[#1f9d55]/90"
              >
                <a href={waLink(link)} target="_blank" rel="noreferrer">
                  <Send /> Kirim uji ke WhatsApp saya
                </a>
              </Button>
              <p className="text-muted-foreground">
                Pilih chat dengan diri sendiri (“Message yourself”) untuk melihat hasil aslinya di
                HP Anda.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ChatBg({
  children,
  dark = false,
  tg = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
  tg?: boolean;
}) {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        backgroundColor: tg ? "#a8c49a" : dark ? "#0b141a" : "#efe7dd",
        backgroundImage: tg
          ? "linear-gradient(135deg, #b5cf9b 0%, #8fb38a 100%)"
          : "radial-gradient(rgb(127 127 127 / 0.08) 1px, transparent 1px)",
        backgroundSize: tg ? undefined : "16px 16px",
      }}
    >
      {children}
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-muted-foreground mt-2 text-xs">{children}</p>;
}
