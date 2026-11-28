"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { ClientPagination } from "@/components/data/ClientPagination";
import { saveShareTemplateAction } from "@/app/(dashboard)/dashboard/undangan/[id]/edit/share-actions";
import {
  defaultTemplate,
  MAX_TEMPLATE,
  normalizeWaNumber,
  PLACEHOLDERS,
  renderShareMessage,
  waLink,
  type ShareInfo,
} from "@/lib/invitations/share";
import { guestLink } from "@/lib/site";
import {
  BookUser,
  Copy,
  Download,
  Link2,
  MessageCircle,
  MoreHorizontal,
  PenLine,
  Search,
  Share2,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

import {
  addGuestAction,
  addGuestsBulkAction,
  deleteGuestsAction,
  listGuestsAction,
  markSentAction,
  setAttendanceAction,
} from "../../../guest-actions";

type Kind = "PERSONAL" | "GROUP" | "PAPER";
type Attendance = "HADIR" | "TIDAK_HADIR" | "RAGU" | null;
type Guest = {
  id: string;
  name: string;
  slug: string;
  group: string | null;
  phone: string | null;
  sentAt: string | null;
  createdAt: string;
  kind: Kind;
  parentId: string | null;
  selfAdded: boolean;
  attendance: Attendance;
  pax: number | null;
  respondedAt: string | null;
};
type SentFilter = "semua" | "belum" | "terkirim";
type KindFilter = "semua" | "PERSONAL" | "GROUP" | "PAPER" | "lewatGrup";
type AttFilter = "semua" | "HADIR" | "TIDAK_HADIR" | "belum";

const KIND_LABEL: Record<Kind, string> = {
  PERSONAL: "Pribadi",
  GROUP: "Grup WA",
  PAPER: "Undangan cetak",
};
const KIND_HINT: Record<Kind, string> = {
  PERSONAL: "Satu tamu/keluarga — link berisi namanya, kehadirannya tercatat otomatis.",
  GROUP:
    "Satu link untuk dikirim ke grup WhatsApp. Yang mengisi kehadiran otomatis tercatat sebagai anggota grup ini.",
  PAPER:
    "Tamu yang menerima undangan cetak — dicatat agar rekap lengkap; kehadiran bisa Anda isi sendiri.",
};
const PAGE_SIZES = [20, 50, 100];

/** Huruf tebal WhatsApp (*tebal*) → Discord (**tebal**); Instagram tanpa format. */
const forDiscord = (t: string) => t.replace(/\*([^*\n]+)\*/g, "**$1**");
const plain = (t: string) => t.replace(/\*([^*\n]+)\*/g, "$1");

function csvCell(v: string) {
  return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}
function download(name: string, rows: string[][]) {
  const csv = "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** Contact Picker API (Chrome Android) — tidak ada di tipe DOM standar. */
type ContactsApi = {
  select: (
    props: ("name" | "tel")[],
    opts?: { multiple?: boolean },
  ) => Promise<{ name?: string[]; tel?: string[] }[]>;
};
const contactsApi = (): ContactsApi | null =>
  typeof navigator !== "undefined" && "contacts" in navigator && "ContactsManager" in window
    ? (navigator as unknown as { contacts: ContactsApi }).contacts
    : null;

function attendanceBadge(g: Guest) {
  if (g.attendance === "HADIR")
    return (
      <Badge className="bg-emerald-100 text-emerald-900">
        Hadir{g.pax && g.pax > 1 ? ` · ${g.pax} orang` : ""}
      </Badge>
    );
  if (g.attendance === "TIDAK_HADIR")
    return <Badge className="bg-rose-100 text-rose-900">Tidak hadir</Badge>;
  if (g.attendance === "RAGU") return <Badge className="bg-amber-100 text-amber-900">Ragu</Badge>;
  return (
    <Badge variant="outline" className="text-muted-foreground font-normal">
      Belum konfirmasi
    </Badge>
  );
}

/**
 * Daftar tamu & kirim undangan: tamu pribadi / undangan grup WA / undangan
 * cetak, tambah satu / tempel massal / dari kontak HP, peringatan nomor ganda,
 * link personal (?to=Nama&g=kunci → kehadiran tercatat otomatis), kirim via
 * WhatsApp / bagikan / Discord / Instagram, kehadiran per tamu (otomatis atau
 * diisi sendiri), tandai terkirim / reset, cari & saring, unduh CSV, template.
 */
export function GuestManager({
  invitationId,
  slug,
  info,
  initialTemplate,
  active,
}: {
  invitationId: string;
  slug: string;
  info: ShareInfo;
  initialTemplate: string | null;
  active: boolean;
}) {
  const [guests, setGuests] = useState<Guest[] | null>(null);
  const [pending, start] = useTransition();
  const [mode, setMode] = useState<"satu" | "massal">("satu");
  const [kind, setKind] = useState<Kind>("PERSONAL");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [group, setGroup] = useState("");
  const [bulk, setBulk] = useState("");
  const [dupConfirm, setDupConfirm] = useState(false);
  const [q, setQ] = useState("");
  const [sentFilter, setSentFilter] = useState<SentFilter>("semua");
  const [kindFilter, setKindFilter] = useState<KindFilter>("semua");
  const [attFilter, setAttFilter] = useState<AttFilter>("semua");
  const [groupFilter, setGroupFilter] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [canShare, setCanShare] = useState(false);
  const [canContacts, setCanContacts] = useState(false);
  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    setCanContacts(!!contactsApi());
  }, []);

  const fallback = useMemo(() => defaultTemplate(info), [info]);
  const [template, setTemplate] = useState(initialTemplate ?? fallback);
  const [showTemplate, setShowTemplate] = useState(false);
  const savedTemplate = useRef(initialTemplate ?? fallback);

  const reload = useCallback(async () => {
    const r = await listGuestsAction(invitationId);
    if (r.ok) setGuests(r.guests);
    else toast.error(r.error);
  }, [invitationId]);
  useEffect(() => {
    void reload();
  }, [reload]);

  // template tersimpan otomatis (null = bawaan)
  useEffect(() => {
    if (template === savedTemplate.current) return;
    const t = window.setTimeout(async () => {
      const value = template.trim() === fallback.trim() ? null : template;
      const r = await saveShareTemplateAction(invitationId, value);
      if (r.ok) savedTemplate.current = template;
      else toast.error(r.error);
    }, 800);
    return () => window.clearTimeout(t);
  }, [template, fallback, invitationId]);

  const linkOf = (g: Pick<Guest, "name" | "slug"> | null) =>
    g ? guestLink(slug, g.name, g.slug) : guestLink(slug);
  const message = (g: Pick<Guest, "name" | "slug"> | null) =>
    renderShareMessage(template, { guestName: g?.name ?? null, link: linkOf(g), info });

  const byId = useMemo(() => new Map((guests ?? []).map((g) => [g.id, g])), [guests]);
  const phoneOwner = useMemo(() => {
    const m = new Map<string, string>();
    for (const g of guests ?? []) if (g.phone) m.set(g.phone, g.name);
    return m;
  }, [guests]);
  const dupOf = (raw: string) => {
    const n = raw.trim() ? normalizeWaNumber(raw) : null;
    return n ? (phoneOwner.get(n) ?? null) : null;
  };
  const singleDup = kind === "GROUP" ? null : dupOf(phone);
  useEffect(() => setDupConfirm(false), [phone, kind]);

  const groups = useMemo(
    () => [...new Set((guests ?? []).map((g) => g.group).filter(Boolean) as string[])].sort(),
    [guests],
  );
  const memberStats = useMemo(() => {
    const m = new Map<string, { total: number; hadir: number; orang: number }>();
    for (const g of guests ?? []) {
      if (!g.parentId) continue;
      const s = m.get(g.parentId) ?? { total: 0, hadir: 0, orang: 0 };
      s.total++;
      if (g.attendance === "HADIR") {
        s.hadir++;
        s.orang += g.pax ?? 1;
      }
      m.set(g.parentId, s);
    }
    return m;
  }, [guests]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (guests ?? []).filter(
      (g) =>
        (!s ||
          g.name.toLowerCase().includes(s) ||
          g.phone?.includes(s) ||
          g.group?.toLowerCase().includes(s)) &&
        (sentFilter === "semua" || (sentFilter === "terkirim" ? !!g.sentAt : !g.sentAt)) &&
        (kindFilter === "semua" ||
          (kindFilter === "lewatGrup" ? !!g.parentId : g.kind === kindFilter && !g.parentId)) &&
        (attFilter === "semua" ||
          (g.kind !== "GROUP" &&
            (attFilter === "belum" ? !g.attendance : g.attendance === attFilter))) &&
        (!groupFilter || g.group === groupFilter),
    );
  }, [guests, q, sentFilter, kindFilter, attFilter, groupFilter]);
  // kembali ke halaman 1 bila pencarian/filter berubah
  useEffect(() => setPage(1), [q, sentFilter, kindFilter, attFilter, groupFilter, pageSize]);
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize));
  const curPage = Math.min(page, pageCount);
  const pageItems = shown.slice((curPage - 1) * pageSize, curPage * pageSize);

  const all = guests ?? [];
  const people = all.filter((g) => g.kind !== "GROUP");
  const sentCount = all.filter((g) => g.sentAt).length;
  const hadirCount = people.filter((g) => g.attendance === "HADIR").length;
  const belumCount = people.filter((g) => !g.attendance).length;

  const markSent = (ids: string[], sent: boolean) =>
    start(async () => {
      const r = await markSentAction(invitationId, ids, sent);
      if (!r.ok) return void toast.error(r.error);
      setGuests((list) =>
        (list ?? []).map((g) =>
          ids.includes(g.id) ? { ...g, sentAt: sent ? new Date().toISOString() : null } : g,
        ),
      );
    });

  const setAttendance = (ids: string[], a: "HADIR" | "TIDAK_HADIR" | null) =>
    start(async () => {
      const target = ids.filter((id) => byId.get(id)?.kind !== "GROUP");
      if (!target.length) return void toast.error("Kehadiran undangan grup diisi oleh anggotanya.");
      const r = await setAttendanceAction(invitationId, target, a);
      if (!r.ok) return void toast.error(r.error);
      await reload();
    });

  const copy = async (text: string, label = "Disalin") => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label);
      return true;
    } catch {
      window.prompt("Salin:", text);
      return false;
    }
  };
  const shareNative = async (g: Guest) => {
    try {
      await navigator.share({ text: message(g) });
      if (!g.sentAt) markSent([g.id], true);
    } catch {
      /* dibatalkan */
    }
  };
  const copyAndOpen = async (text: string, url: string, label: string, g: Guest) => {
    await copy(text, label);
    window.open(url, "_blank", "noopener");
    if (!g.sentAt) markSent([g.id], true);
  };

  const addSingle = () =>
    start(async () => {
      const r = await addGuestAction(invitationId, { name, phone, group, kind });
      if (!r.ok) return void toast.error(r.error);
      if (r.errors.length) return void toast.error(r.errors[0]);
      toast.success(`${KIND_LABEL[kind]} ditambahkan`);
      setName("");
      setPhone("");
      setDupConfirm(false);
      await reload();
    });

  const addBulk = (text: string, k: Kind) =>
    start(async () => {
      const r = await addGuestsBulkAction(invitationId, text, group, k);
      if (!r.ok) return void toast.error(r.error);
      toast.success(`${r.added} tamu ditambahkan`, {
        description: r.errors.slice(0, 3).join("\n") || undefined,
      });
      if (!r.errors.length) setBulk("");
      await reload();
    });

  const submitBulk = () => {
    const lines = bulk.split(/\r?\n/).filter((l) => l.trim());
    const dups =
      kind === "GROUP" ? [] : lines.map((l) => l.split(/[,;\t]/)[1] ?? "").filter((p) => dupOf(p));
    if (
      dups.length &&
      !confirm(
        `${dups.length} nomor sudah tercatat di daftar tamu. Tetap tambahkan semuanya? (Pilih Batal untuk memeriksa dulu.)`,
      )
    )
      return;
    addBulk(bulk, kind);
  };

  const pickContacts = async () => {
    const api = contactsApi();
    if (!api) return;
    try {
      const picked = await api.select(["name", "tel"], { multiple: true });
      const lines = picked
        .map((c) => {
          const n = c.name?.[0]?.trim();
          const t = c.tel?.[0]?.trim() ?? "";
          return n ? `${n.replace(/[,;\t]/g, " ")}, ${t}` : null;
        })
        .filter(Boolean) as string[];
      if (!lines.length) return;
      const dups = lines.filter((l) => dupOf(l.split(",")[1] ?? "")).length;
      if (
        dups &&
        !confirm(`${dups} dari ${lines.length} kontak sudah ada di daftar tamu. Tetap tambahkan?`)
      )
        return;
      addBulk(lines.join("\n"), "PERSONAL");
    } catch {
      toast.error("Gagal membuka kontak. Pastikan izin akses kontak diberikan.");
    }
  };

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div className="space-y-6 lg:sticky lg:top-24">
        {/* Tambah tamu */}
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl font-normal">Tambah tamu</CardTitle>
            <CardDescription>
              Satu per satu, tempel daftar, atau ambil dari kontak HP.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Select value={kind} onValueChange={(v) => setKind(v as Kind)}>
              <SelectTrigger className="w-full" aria-label="Jenis undangan">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PERSONAL">Undangan pribadi (per tamu)</SelectItem>
                <SelectItem value="GROUP">Undangan grup WhatsApp</SelectItem>
                <SelectItem value="PAPER">Undangan cetak</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-muted-foreground text-xs">{KIND_HINT[kind]}</p>

            <Tabs value={mode} onValueChange={(v) => setMode(v as "satu" | "massal")}>
              <TabsList>
                <TabsTrigger value="satu">Satu per satu</TabsTrigger>
                <TabsTrigger value="massal">Tempel banyak</TabsTrigger>
              </TabsList>
              <TabsContent value="satu" className="pt-3">
                <form
                  className="grid grid-cols-2 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (singleDup && !dupConfirm) return void setDupConfirm(true);
                    addSingle();
                  }}
                >
                  <Input
                    className="col-span-2"
                    placeholder={
                      kind === "GROUP" ? "Nama grup (mis. Grup Alumni SMA)" : "Nama tamu"
                    }
                    aria-label={kind === "GROUP" ? "Nama grup" : "Nama tamu"}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={80}
                  />
                  {kind !== "GROUP" && (
                    <Input
                      placeholder="No. WA (opsional)"
                      aria-label="Nomor WhatsApp"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  )}
                  <Input
                    className={kind === "GROUP" ? "col-span-2" : undefined}
                    placeholder={kind === "GROUP" ? "Label grup (opsional)" : "Grup (opsional)"}
                    aria-label="Grup"
                    list="guest-groups"
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                    maxLength={40}
                  />
                  {singleDup && (
                    <p
                      role="alert"
                      className="col-span-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-950"
                      data-testid="dup-warning"
                    >
                      Nomor ini sudah tercatat atas nama <b>{singleDup}</b>. Kosongkan nomornya,
                      atau tekan <b>Tetap tambah</b> bila memang orang yang berbeda.
                    </p>
                  )}
                  <Button type="submit" className="col-span-2" disabled={pending}>
                    <UserPlus />{" "}
                    {singleDup ? "Tetap tambah" : `Tambah ${KIND_LABEL[kind].toLowerCase()}`}
                  </Button>
                  {canContacts && kind === "PERSONAL" && (
                    <Button
                      type="button"
                      variant="outline"
                      className="col-span-2"
                      disabled={pending}
                      onClick={() => void pickContacts()}
                    >
                      <BookUser /> Pilih dari kontak HP
                    </Button>
                  )}
                </form>
              </TabsContent>
              <TabsContent value="massal" className="space-y-2 pt-3">
                <form
                  className="space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitBulk();
                  }}
                >
                  <Textarea
                    className="font-mono"
                    rows={6}
                    value={bulk}
                    onChange={(e) => setBulk(e.target.value)}
                    placeholder={
                      kind === "GROUP"
                        ? "Satu nama grup per baris, contoh:\nGrup Alumni SMA\nRekan Kantor\nKeluarga Besar Bandung"
                        : "Satu tamu per baris, contoh:\nBudi Santoso, 0812 3456 7890\nKeluarga Pak RT\nSiti, 0857…, Teman kantor"
                    }
                  />
                  <div className="grid gap-2">
                    <Input
                      placeholder="Grup untuk semua (opsional)"
                      list="guest-groups"
                      value={group}
                      onChange={(e) => setGroup(e.target.value)}
                      maxLength={40}
                    />
                    <Button type="submit" disabled={pending || !bulk.trim()}>
                      Tambahkan semua
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
            <datalist id="guest-groups">
              {groups.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </CardContent>
        </Card>

        {/* Template pesan + link umum */}
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl font-normal">Pesan undangan</CardTitle>
            <CardDescription>
              Link umum memakai sapaan tanpa nama dan tidak mencatat kehadiran per tamu — untuk
              grup, lebih baik buat <b>Undangan grup WhatsApp</b>.
              {!active && " Link baru bisa dibuka tamu setelah undangan tayang."}
            </CardDescription>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setShowTemplate((v) => !v)}>
                <PenLine /> {showTemplate ? "Tutup template" : "Ubah template"}
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href={waLink(message(null))} target="_blank" rel="noreferrer">
                  <MessageCircle /> Kirim link umum
                </a>
              </Button>
            </div>
          </CardHeader>
          {showTemplate && (
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {PLACEHOLDERS.map((p) => (
                  <Badge
                    key={p.key}
                    asChild
                    variant="outline"
                    className="cursor-pointer font-mono"
                    title={p.label}
                  >
                    <button type="button" onClick={() => setTemplate((t) => `${t}${p.key}`)}>
                      {p.key}
                    </button>
                  </Badge>
                ))}
                <Button variant="link" size="xs" onClick={() => setTemplate(fallback)}>
                  Kembalikan bawaan
                </Button>
              </div>
              <Textarea
                rows={8}
                maxLength={MAX_TEMPLATE}
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
              />
              <p className="text-muted-foreground text-xs">
                Tersimpan otomatis. Pratinjau (tamu contoh “Budi”):
              </p>
              <pre className="bg-muted/60 rounded-lg p-3 text-xs whitespace-pre-wrap">
                {message({ name: "Budi", slug: "budi-contoh" })}
              </pre>
            </CardContent>
          )}
        </Card>
      </div>

      {/* Daftar tamu */}
      <Card className="min-h-80">
        <CardHeader>
          <CardTitle className="font-heading text-xl font-normal">Daftar tamu</CardTitle>
          <CardDescription>
            {people.length} tamu · {all.length - people.length} grup WA · {sentCount} terkirim ·{" "}
            {hadirCount} hadir · {belumCount} belum konfirmasi
          </CardDescription>
          <CardAction>
            <Button
              variant="outline"
              size="sm"
              disabled={!guests?.length}
              onClick={() =>
                download(`tamu-${slug}.csv`, [
                  [
                    "Nama",
                    "Jenis",
                    "WhatsApp",
                    "Grup",
                    "Kehadiran",
                    "Jumlah orang",
                    "Link",
                    "Terkirim",
                  ],
                  ...all.map((g) => [
                    g.name,
                    g.parentId ? "Lewat grup" : KIND_LABEL[g.kind],
                    g.phone ?? "",
                    g.group ?? "",
                    g.kind === "GROUP"
                      ? ""
                      : g.attendance === "HADIR"
                        ? "Hadir"
                        : g.attendance === "TIDAK_HADIR"
                          ? "Tidak hadir"
                          : g.attendance === "RAGU"
                            ? "Ragu"
                            : "Belum konfirmasi",
                    g.attendance === "HADIR" ? String(g.pax ?? 1) : "",
                    linkOf(g),
                    g.sentAt ? new Date(g.sentAt).toLocaleString("id-ID") : "",
                  ]),
                ])
              }
            >
              <Download /> Unduh CSV
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-0 flex-[1_1_100%] sm:flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                className="pl-8"
                placeholder="Cari nama, grup, atau nomor"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <Select value={kindFilter} onValueChange={(v) => setKindFilter(v as KindFilter)}>
              <SelectTrigger className="w-36" aria-label="Jenis undangan">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua jenis</SelectItem>
                <SelectItem value="PERSONAL">Pribadi</SelectItem>
                <SelectItem value="GROUP">Grup WA</SelectItem>
                <SelectItem value="lewatGrup">Lewat grup</SelectItem>
                <SelectItem value="PAPER">Undangan cetak</SelectItem>
              </SelectContent>
            </Select>
            <Select value={attFilter} onValueChange={(v) => setAttFilter(v as AttFilter)}>
              <SelectTrigger className="w-40" aria-label="Kehadiran">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua kehadiran</SelectItem>
                <SelectItem value="HADIR">Hadir</SelectItem>
                <SelectItem value="TIDAK_HADIR">Tidak hadir</SelectItem>
                <SelectItem value="belum">Belum konfirmasi</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sentFilter} onValueChange={(v) => setSentFilter(v as SentFilter)}>
              <SelectTrigger className="w-36" aria-label="Status kirim">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua status</SelectItem>
                <SelectItem value="belum">Belum dikirim</SelectItem>
                <SelectItem value="terkirim">Sudah dikirim</SelectItem>
              </SelectContent>
            </Select>
            {groups.length > 0 && (
              <Select
                value={groupFilter || "__all"}
                onValueChange={(v) => setGroupFilter(v === "__all" ? "" : v)}
              >
                <SelectTrigger className="w-36" aria-label="Grup">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all">Semua grup</SelectItem>
                  {groups.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          {selected.size > 0 && (
            <div className="bg-muted/60 flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-sm">
              {selected.size} dipilih:
              <Button variant="ghost" size="sm" onClick={() => markSent([...selected], true)}>
                Tandai terkirim
              </Button>
              <Button variant="ghost" size="sm" onClick={() => markSent([...selected], false)}>
                Reset status
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    Kehadiran…
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={() => setAttendance([...selected], "HADIR")}>
                    Tandai hadir
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setAttendance([...selected], "TIDAK_HADIR")}>
                    Tandai tidak hadir
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setAttendance([...selected], null)}>
                    Kosongkan (belum konfirmasi)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() =>
                  confirm(`Hapus ${selected.size} tamu?`) &&
                  start(async () => {
                    const r = await deleteGuestsAction(invitationId, [...selected]);
                    if (!r.ok) return void toast.error(r.error);
                    setSelected(new Set());
                    await reload();
                  })
                }
              >
                <Trash2 /> Hapus
              </Button>
              <Button
                variant="link"
                size="xs"
                className="ml-auto"
                onClick={() => setSelected(new Set())}
              >
                Batal
              </Button>
            </div>
          )}

          {guests === null ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : shown.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <span className="bg-sand text-primary grid size-14 place-items-center rounded-full">
                <Users className="size-6" />
              </span>
              <p className="font-heading text-xl">
                {guests.length === 0 ? "Belum ada tamu" : "Tidak ada yang cocok"}
              </p>
              <p className="text-muted-foreground max-w-xs text-sm">
                {guests.length === 0
                  ? "Tambahkan tamu satu per satu atau tempel daftar sekaligus, lalu kirim undangan personal lewat WhatsApp."
                  : "Coba kata kunci atau saringan lain."}
              </p>
            </div>
          ) : (
            <ul className="divide-y">
              <li className="text-muted-foreground flex items-center gap-2 py-2 text-xs">
                <input
                  type="checkbox"
                  className="accent-primary size-4"
                  aria-label="Pilih semua yang tampil"
                  checked={pageItems.length > 0 && pageItems.every((g) => selected.has(g.id))}
                  onChange={(e) =>
                    setSelected(e.target.checked ? new Set(pageItems.map((g) => g.id)) : new Set())
                  }
                />
                Pilih semua di halaman ini ({pageItems.length})
              </li>
              {pageItems.map((g) => {
                const msg = message(g);
                const isGroup = g.kind === "GROUP";
                const parent = g.parentId ? byId.get(g.parentId) : null;
                const ms = isGroup ? memberStats.get(g.id) : null;
                return (
                  <li
                    key={g.id}
                    className="flex flex-wrap items-center gap-2 py-3"
                    data-testid="guest-row"
                  >
                    <input
                      type="checkbox"
                      className="accent-primary size-4"
                      aria-label={`Pilih ${g.name}`}
                      checked={selected.has(g.id)}
                      onChange={() => toggle(g.id)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                        <span className="truncate">{g.name}</span>
                        {g.kind !== "PERSONAL" && (
                          <Badge variant="secondary" className="font-normal">
                            {KIND_LABEL[g.kind]}
                          </Badge>
                        )}
                        {g.group && !isGroup && (
                          <Badge variant="outline" className="font-normal">
                            {g.group}
                          </Badge>
                        )}
                        {!isGroup && attendanceBadge(g)}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {isGroup
                          ? `${ms?.total ?? 0} anggota mengisi · ${ms?.hadir ?? 0} hadir${ms?.orang ? ` (${ms.orang} orang)` : ""}`
                          : g.parentId
                            ? `Mengisi lewat ${parent ? parent.name : "grup (sudah dihapus)"}`
                            : g.phone
                              ? `+${g.phone}`
                              : "tanpa nomor"}
                        {!g.parentId && (
                          <>
                            {" · "}
                            {g.sentAt ? (
                              <span className="text-emerald-700">
                                terkirim {new Date(g.sentAt).toLocaleDateString("id-ID")}
                              </span>
                            ) : (
                              "belum dikirim"
                            )}
                          </>
                        )}
                      </p>
                    </div>
                    {/* HP: tombol di baris kedua (nama tidak terhimpit) */}
                    {!g.parentId && (
                      <div className="flex w-full gap-2 pl-6 sm:w-auto sm:pl-0">
                        {g.kind !== "PAPER" && (
                          <Button
                            asChild
                            size="sm"
                            className="bg-[#1f9d55] text-white hover:bg-[#1f9d55]/90"
                          >
                            <a
                              href={waLink(msg, isGroup ? null : g.phone)}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => !g.sentAt && markSent([g.id], true)}
                            >
                              <MessageCircle /> {isGroup ? "Kirim ke grup" : "WhatsApp"}
                            </a>
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void copy(msg, "Pesan disalin")}
                        >
                          <Copy /> Pesan
                        </Button>
                        <RowMenu
                          guest={g}
                          canShare={canShare}
                          onShare={() => void shareNative(g)}
                          onCopyLink={() => void copy(linkOf(g), "Link disalin")}
                          onDiscord={() =>
                            void copyAndOpen(
                              forDiscord(msg),
                              "https://discord.com/channels/@me",
                              "Pesan disalin — tempel di Discord",
                              g,
                            )
                          }
                          onInstagram={() =>
                            void copyAndOpen(
                              plain(msg),
                              "https://www.instagram.com/direct/inbox/",
                              "Pesan disalin — tempel di DM Instagram",
                              g,
                            )
                          }
                          onAttendance={(a) => setAttendance([g.id], a)}
                          onMarkSent={(s) => markSent([g.id], s)}
                        />
                      </div>
                    )}
                    {g.parentId && (
                      <div className="flex w-full justify-end gap-2 pl-6 sm:w-auto sm:pl-0">
                        <RowMenu
                          guest={g}
                          canShare={false}
                          onAttendance={(a) => setAttendance([g.id], a)}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {guests !== null && shown.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
                <SelectTrigger size="sm" className="w-36" aria-label="Baris per halaman">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZES.map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} per halaman
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <ClientPagination
                page={curPage}
                total={shown.length}
                pageSize={pageSize}
                onPage={setPage}
                unit="tamu"
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/** Menu "Lainnya" per tamu: bagikan, salin link, Discord, Instagram, kehadiran, status kirim. */
function RowMenu({
  guest,
  canShare,
  onShare,
  onCopyLink,
  onDiscord,
  onInstagram,
  onAttendance,
  onMarkSent,
}: {
  guest: Guest;
  canShare: boolean;
  onShare?: () => void;
  onCopyLink?: () => void;
  onDiscord?: () => void;
  onInstagram?: () => void;
  onAttendance: (a: "HADIR" | "TIDAK_HADIR" | null) => void;
  onMarkSent?: (sent: boolean) => void;
}) {
  const isGroup = guest.kind === "GROUP";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Lainnya untuk ${guest.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {onCopyLink && (
          <>
            <DropdownMenuLabel>Bagikan</DropdownMenuLabel>
            {canShare && onShare && (
              <DropdownMenuItem onSelect={onShare}>
                <Share2 /> Bagikan ke aplikasi lain…
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={onCopyLink}>
              <Link2 /> Salin link
            </DropdownMenuItem>
            {onDiscord && (
              <DropdownMenuItem onSelect={onDiscord}>
                <MessageCircle /> Salin pesan &amp; buka Discord
              </DropdownMenuItem>
            )}
            {onInstagram && (
              <DropdownMenuItem onSelect={onInstagram}>
                <MessageCircle /> Salin pesan &amp; buka DM Instagram
              </DropdownMenuItem>
            )}
          </>
        )}
        {!isGroup && (
          <>
            {onCopyLink && <DropdownMenuSeparator />}
            <DropdownMenuLabel>Kehadiran</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => onAttendance("HADIR")}>Tandai hadir</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onAttendance("TIDAK_HADIR")}>
              Tandai tidak hadir
            </DropdownMenuItem>
            {guest.attendance && (
              <DropdownMenuItem onSelect={() => onAttendance(null)}>
                Kosongkan (belum konfirmasi)
              </DropdownMenuItem>
            )}
          </>
        )}
        {onMarkSent && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onMarkSent(!guest.sentAt)}>
              {guest.sentAt ? "Kembalikan ke belum dikirim" : "Tandai sudah dikirim"}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
