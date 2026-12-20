"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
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
import { groupThousands, MoneyInput } from "@/components/ui/money-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { saveVoucherAction, type VoucherInput } from "./actions";

/** Data voucher untuk form (tanggal "YYYY-MM-DD" WIB, angka sebagai teks). */
export interface VoucherFormValue {
  id: string;
  code: string;
  kind: "PERCENT" | "AMOUNT";
  value: number;
  maxDiscount: number | null;
  minAmount: number | null;
  quota: number | null;
  validFrom: string;
  validUntil: string;
  partnerName: string;
  partnerContact: string;
  commissionPercent: number | null;
  note: string;
}

const money = (n: number | null | undefined) => (n ? groupThousands(String(n)) : "");

/** Dialog tambah / ubah voucher. */
export function VoucherDialog({
  voucher,
  open,
  onOpenChange,
}: {
  voucher?: VoucherFormValue;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [kind, setKind] = useState<"PERCENT" | "AMOUNT">(voucher?.kind ?? "PERCENT");
  const v = voucher;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{v ? `Ubah voucher ${v.code}` : "Voucher baru"}</DialogTitle>
          <DialogDescription>
            Potongan dihitung dari harga tema saat checkout. Kuota berkurang saat pesanan lunas.
          </DialogDescription>
        </DialogHeader>
        <form
          id="voucher-form"
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
            const input = { ...fd, kind, id: v?.id } as VoucherInput;
            start(async () => {
              const r = await saveVoucherAction(input);
              if (!r.ok) {
                toast.error(r.error);
                return;
              }
              toast.success(v ? `Voucher ${r.code} diperbarui` : `Voucher ${r.code} dibuat`);
              onOpenChange(false);
              router.refresh();
            });
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="v-code">Kode</Label>
            <Input
              id="v-code"
              name="code"
              required
              defaultValue={v?.code}
              maxLength={24}
              placeholder="mis. WOMELATI10"
              className="font-mono uppercase"
              autoComplete="off"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="v-kind">Jenis potongan</Label>
            <Select value={kind} onValueChange={(k) => setKind(k as typeof kind)}>
              <SelectTrigger id="v-kind" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PERCENT">Persen (%)</SelectItem>
                <SelectItem value="AMOUNT">Nominal (Rp)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {kind === "PERCENT" ? (
            <>
              <div className="grid gap-2">
                <Label htmlFor="v-value">Potongan (%)</Label>
                <Input
                  id="v-value"
                  name="value"
                  required
                  inputMode="numeric"
                  defaultValue={v?.kind === "PERCENT" ? v.value : ""}
                  placeholder="10"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="v-max">Potongan maksimal (opsional)</Label>
                <MoneyInput
                  id="v-max"
                  name="maxDiscount"
                  maxDigits={7}
                  defaultValue={money(v?.maxDiscount)}
                />
              </div>
            </>
          ) : (
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="v-value">Potongan (Rp)</Label>
              <MoneyInput
                id="v-value"
                name="value"
                required
                maxDigits={7}
                defaultValue={v?.kind === "AMOUNT" ? money(v.value) : ""}
              />
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="v-quota">Kuota pesanan (opsional)</Label>
            <Input
              id="v-quota"
              name="quota"
              inputMode="numeric"
              defaultValue={v?.quota ?? ""}
              placeholder="Kosong = tanpa batas"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="v-min">Harga tema minimal (opsional)</Label>
            <MoneyInput
              id="v-min"
              name="minAmount"
              maxDigits={7}
              defaultValue={money(v?.minAmount)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="v-from">Berlaku mulai (opsional)</Label>
            <Input id="v-from" name="validFrom" type="date" defaultValue={v?.validFrom} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="v-until">Berlaku sampai (opsional)</Label>
            <Input id="v-until" name="validUntil" type="date" defaultValue={v?.validUntil} />
          </div>

          <p className="text-muted-foreground border-t pt-3 text-xs sm:col-span-2">
            Mitra (WO / afiliasi) — isi bila voucher ini milik mitra agar komisinya terekap.
          </p>
          <div className="grid gap-2">
            <Label htmlFor="v-partner">Nama mitra (opsional)</Label>
            <Input
              id="v-partner"
              name="partnerName"
              maxLength={80}
              defaultValue={v?.partnerName}
              placeholder="mis. Melati Wedding Organizer"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="v-commission">Komisi mitra (%)</Label>
            <Input
              id="v-commission"
              name="commissionPercent"
              inputMode="numeric"
              defaultValue={v?.commissionPercent ?? ""}
              placeholder="mis. 5"
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="v-contact">Kontak mitra (opsional)</Label>
            <Input
              id="v-contact"
              name="partnerContact"
              maxLength={120}
              defaultValue={v?.partnerContact}
              placeholder="No. WA / rekening untuk pembayaran komisi"
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="v-note">Catatan (opsional)</Label>
            <Textarea id="v-note" name="note" maxLength={300} rows={2} defaultValue={v?.note} />
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button type="submit" form="voucher-form" disabled={pending}>
            {pending ? "Menyimpan…" : "Simpan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Tombol "Voucher baru" di kepala halaman. */
export function NewVoucherButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus /> Voucher baru
      </Button>
      {open && <VoucherDialog open={open} onOpenChange={setOpen} />}
    </>
  );
}
