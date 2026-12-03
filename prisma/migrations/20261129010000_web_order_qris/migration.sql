-- QRIS buatan sendiri (Core API): isi QR & batas waktu bayar
ALTER TABLE "WebOrder" ADD COLUMN "qrString" TEXT,
ADD COLUMN "qrExpiresAt" TIMESTAMP(3);
