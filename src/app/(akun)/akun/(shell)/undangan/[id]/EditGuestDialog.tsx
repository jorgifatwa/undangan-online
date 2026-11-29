"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { normalizeWaNumber } from "@/lib/invitations/share";

import { updateGuestAction } from "../../../guest-actions";

export type EditableGuest = {
  id: string;
  name: string;
  phone: string | null;
  group: string | null;
  kind: "PERSONAL" | "GROUP" | "PAPER";
  parentId: string | null;
};

/**
 * Ubah tamu / ubah grup: nama, nomor WA, label grup, jenis (pribadi ↔ cetak).
 * Kunci link tamu tidak berubah → link yang sudah dikirim tetap berfungsi &
 * kehadiran tetap tercatat di tamu yang sama.
 */
export function EditGuestDialog({
  invitationId,
  guest,
  groups,
  phoneOwner,
  onClose,
  onSaved,
}: {
  invitationId: string;
  guest: EditableGuest | null;
  groups: string[];
  /** Nomor (62…) → nama tamu pemiliknya, untuk peringatan nomor ganda. */
  phoneOwner: Map<string, { id: string; name: string }>;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}) {
  const [pending, start] = useTransition();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [group, setGroup] = useState("");
  const [kind, setKind] = useState<"PERSONAL" | "PAPER">("PERSONAL");
  const [dupOk, setDupOk] = useState(false);

  useEffect(() => {
    if (!guest) return;
    setName(guest.name);
    setPhone(guest.phone ? `+${guest.phone}` : "");
    setGroup(guest.group ?? "");
    setKind(guest.kind === "PAPER" ? "PAPER" : "PERSONAL");
    setDupOk(false);
  }, [guest]);
  useEffect(() => setDupOk(false), [phone]);

  const isGroup = guest?.kind === "GROUP";
  const n = phone.trim() ? normalizeWaNumber(phone) : null;
  const owner = n ? phoneOwner.get(n) : undefined;
  const dup = owner && owner.id !== guest?.id ? owner.name : null;
  const invalidPhone = !!phone.trim() && !n;

  const save = () => {
    if (!guest) return;
    if (dup && !dupOk) return void setDupOk(true);
    start(async () => {
      const r = await updateGuestAction(invitationId, guest.id, {
        name,
        phone: isGroup ? "" : phone,
        group,
        ...(isGroup ? {} : { kind }),
      });
      if (!r.ok) return void toast.error(r.error);
      toast.success(isGroup ? "Undangan grup diperbarui" : "Tamu diperbarui");
      await onSaved();
      onClose();
    });
  };

  return (
    <Dialog open={!!guest} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-normal">
            {isGroup ? "Ubah undangan grup" : "Ubah tamu"}
          </DialogTitle>
          <DialogDescription>
            Link yang sudah dikirim tetap berfungsi; pesan berikutnya memakai data baru.
          </DialogDescription>
        </DialogHeader>
        <form
          id="edit-guest"
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="eg-name">{isGroup ? "Nama grup" : "Nama tamu"}</Label>
            <Input
              id="eg-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={80}
            />
            <p className="text-muted-foreground text-xs">
              {isGroup
                ? "Tampil di sampul undangan saat link grup dibuka."
                : "Sapaan di undangan, mis. “Bapak Ahmad & Keluarga”."}
            </p>
          </div>
          {!isGroup && (
            <div className="grid gap-1.5">
              <Label htmlFor="eg-phone">Nomor WhatsApp (opsional)</Label>
              <Input
                id="eg-phone"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={invalidPhone || undefined}
              />
              {invalidPhone && <p className="text-destructive text-xs">Nomor tidak valid.</p>}
              {dup && (
                <p
                  role="alert"
                  className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-950"
                  data-testid="edit-dup-warning"
                >
                  Nomor ini sudah tercatat atas nama <b>{dup}</b>. Tekan <b>Tetap simpan</b> bila
                  memang orang yang berbeda.
                </p>
              )}
            </div>
          )}
          <div className={isGroup ? "grid gap-1.5" : "grid grid-cols-2 gap-3"}>
            <div className="grid gap-1.5">
              <Label htmlFor="eg-group">
                {isGroup ? "Label grup (opsional)" : "Grup (opsional)"}
              </Label>
              <Input
                id="eg-group"
                list="edit-guest-groups"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                maxLength={40}
              />
              <datalist id="edit-guest-groups">
                {groups.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
            {!isGroup && !guest?.parentId && (
              <div className="grid gap-1.5">
                <Label>Jenis</Label>
                <Select value={kind} onValueChange={(v) => setKind(v as "PERSONAL" | "PAPER")}>
                  <SelectTrigger className="w-full" aria-label="Jenis tamu">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERSONAL">Pribadi</SelectItem>
                    <SelectItem value="PAPER">Undangan cetak</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            form="edit-guest"
            disabled={pending || invalidPhone || !name.trim()}
          >
            {pending ? "Menyimpan…" : dup ? "Tetap simpan" : "Simpan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
