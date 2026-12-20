"use client";

import { Copy, Ellipsis, Link2, Pencil, Power, PowerOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { setVoucherActiveAction } from "./actions";
import { VoucherDialog, type VoucherFormValue } from "./VoucherDialog";

async function copy(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} disalin`);
  } catch {
    toast.error("Gagal menyalin — salin manual: " + text);
  }
}

/** Menu aksi per voucher: ubah, salin kode / link mitra, aktif-nonaktifkan. */
export function VoucherRowActions({
  voucher,
  active,
  shareUrl,
}: {
  voucher: VoucherFormValue;
  active: boolean;
  shareUrl: string;
}) {
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Aksi voucher ${voucher.code}`}>
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setEdit(true)}>
            <Pencil /> Ubah
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => copy(voucher.code, "Kode")}>
            <Copy /> Salin kode
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => copy(shareUrl, "Link voucher")}>
            <Link2 /> Salin link voucher
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={pending}
            onSelect={() =>
              start(async () => {
                const r = await setVoucherActiveAction(voucher.id, !active);
                if (!r.ok) toast.error(r.error);
                else {
                  toast.success(active ? "Voucher dinonaktifkan" : "Voucher diaktifkan");
                  router.refresh();
                }
              })
            }
          >
            {active ? (
              <>
                <PowerOff /> Nonaktifkan
              </>
            ) : (
              <>
                <Power /> Aktifkan
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {edit && <VoucherDialog voucher={voucher} open={edit} onOpenChange={setEdit} />}
    </>
  );
}
