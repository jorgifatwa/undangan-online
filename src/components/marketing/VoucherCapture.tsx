"use client";

import { useEffect } from "react";

import { captureVoucherFromUrl } from "@/lib/vouchers/client";

/** Simpan ?voucher=KODE dari link mitra (WO / afiliasi) untuk checkout nanti. */
export function VoucherCapture() {
  useEffect(() => {
    captureVoucherFromUrl();
  }, []);
  return null;
}
