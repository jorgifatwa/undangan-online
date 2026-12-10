import "server-only";

import { formatTanggal } from "@/lib/format";
import { siteConfig } from "@/lib/site";

/**
 * Template email HTML bergaya brand (maroon + emas), aman untuk Gmail/Outlook:
 * tabel + style inline, lebar 560 px, gambar PNG/JPG dari /public/email
 * (pnpm email:assets). Selalu disertai versi teks biasa (multipart) — rasio
 * teks:gambar yang sehat & versi teks membantu email tidak masuk spam.
 */

const MAROON = "#6e1423";
const GOLD = "#c9a45c";
const INK = "#2f2320";
const MUTED = "#76655c";
const PAPER = "#faf6f0";
const LINE = "#eadfd2";
const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
const asset = (p: string) => `${siteConfig.appUrl}/email/${p}`;

function layout(o: { preheader: string; body: string }) {
  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${esc(siteConfig.name)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${LINE};border-radius:16px;overflow:hidden;">
<tr><td align="center" style="background:${MAROON};padding:26px 24px;">
<img src="${asset("logo.png")}" width="220" height="24" alt="${esc(siteConfig.name)}" style="display:block;border:0;width:220px;height:auto;">
</td></tr>
${o.body}
<tr><td style="padding:18px 28px 26px;border-top:1px solid ${LINE};font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED};text-align:center;">
Email ini dikirim karena ada pesanan undangan atas nama Anda di
<a href="${siteConfig.appUrl}" style="color:${MAROON};">${esc(siteConfig.name)}</a>.<br>
Butuh bantuan? Cukup balas email ini.
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:6px auto 0;">
<tr><td align="center" style="border-radius:999px;background:${MAROON};">
<a href="${esc(href)}" style="display:inline-block;padding:14px 30px;font-family:${FONT};font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:999px;">${esc(label)}</a>
</td></tr></table>`;
}

/** Email link khusus untuk pembeli (pesanan website lunas / kirim ulang). */
export function claimLinkEmail(v: {
  customerName: string;
  themeId: string;
  themeName: string;
  url: string;
  expiresAt: Date;
  paid?: boolean;
  /** Akun login pembeli (pesanan website). password null = kata sandi sudah dikirim sebelumnya. */
  login?: { email: string; password: string | null; url: string } | null;
}) {
  const until = formatTanggal(v.expiresAt);
  const loginBox = v.login
    ? `
<tr><td style="padding:14px 28px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};border-radius:12px;">
<tr><td style="padding:16px;font-family:${FONT};font-size:14px;line-height:1.6;color:${INK};">
<b>Akun Anda</b><br>
Setelah undangan tayang, masuk ke <a href="${esc(v.login.url)}" style="color:${MAROON};">${esc(v.login.url)}</a> untuk mengubah data, melihat ucapan &amp; RSVP, dan mengirim undangan ke tamu.<br>
Email: <b>${esc(v.login.email)}</b><br>
${v.login.password ? `Kata sandi: <b style="font-family:monospace;font-size:15px;">${esc(v.login.password)}</b>` : "Kata sandi: ada di email pembayaran pertama (lupa? hubungi admin)."}
</td></tr>
</table>
</td></tr>`
    : "";
  const subject = v.paid
    ? `Pembayaran diterima — isi undangan tema ${v.themeName}`
    : `Link pengisian undangan tema ${v.themeName}`;
  const intro = v.paid
    ? `Terima kasih, pembayaran Anda sudah kami terima. Undangan tema <b>${esc(v.themeName)}</b> siap Anda isi.`
    : `Terima kasih sudah memesan undangan tema <b>${esc(v.themeName)}</b>. Silakan isi data undangan Anda lewat link berikut.`;
  const steps = [
    "Buka link dan isi data undangan — tersimpan otomatis, boleh dicicil.",
    "Periksa pratinjau, lalu konfirmasi agar undangan tayang.",
    "Bagikan ke tamu lewat WhatsApp, lengkap dengan nama masing-masing.",
  ];
  const body = `
<tr><td style="padding:30px 28px 8px;font-family:${FONT};color:${INK};">
<p style="margin:0 0 6px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold;">${v.paid ? "Pembayaran diterima" : "Link pengisian undangan"}</p>
<h1 style="margin:0 0 14px;font-family:${SERIF};font-weight:normal;font-size:26px;line-height:1.25;color:${INK};">Halo, ${esc(v.customerName)}</h1>
<p style="margin:0;font-size:15px;line-height:1.65;color:${INK};">${intro}</p>
</td></tr>
<tr><td align="center" style="padding:22px 28px 6px;">
<img src="${asset(`tema-${v.themeId}.jpg`)}" width="180" alt="Sampul tema ${esc(v.themeName)}" style="display:block;border:0;width:180px;height:auto;border-radius:14px;border:6px solid #1c1514;">
<p style="margin:12px 0 0;font-family:${SERIF};font-size:17px;color:${INK};">Tema ${esc(v.themeName)}</p>
</td></tr>
<tr><td align="center" style="padding:20px 28px 6px;">
${button(v.url, "Isi data undangan")}
<p style="margin:12px 0 0;font-family:${FONT};font-size:13px;color:${MUTED};">Link berlaku sampai <b style="color:${INK};">${esc(until)}</b></p>
</td></tr>
<tr><td style="padding:22px 28px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};border-radius:12px;">
${steps
  .map(
    (
      s,
      i,
    ) => `<tr><td valign="top" style="padding:${i === 0 ? 16 : 6}px 0 ${i === steps.length - 1 ? 16 : 6}px 16px;width:28px;font-family:${SERIF};font-size:18px;color:${MAROON};">${i + 1}</td>
<td style="padding:${i === 0 ? 16 : 6}px 16px ${i === steps.length - 1 ? 16 : 6}px 8px;font-family:${FONT};font-size:14px;line-height:1.55;color:${INK};">${esc(s)}</td></tr>`,
  )
  .join("")}
</table>
</td></tr>${loginBox}
<tr><td style="padding:14px 28px 24px;font-family:${FONT};font-size:13px;line-height:1.6;color:${MUTED};">
Selama belum dikonfirmasi, Anda boleh mengganti ke tema lain dengan harga yang sama.
Mohon jangan bagikan link ini ke orang lain.<br><br>
Tombol tidak bisa diklik? Salin alamat ini ke browser:<br>
<a href="${esc(v.url)}" style="color:${MAROON};word-break:break-all;">${esc(v.url)}</a>
</td></tr>`;

  const text = [
    `Halo ${v.customerName},`,
    "",
    v.paid
      ? `Terima kasih, pembayaran Anda sudah kami terima. Undangan tema ${v.themeName} siap Anda isi.`
      : `Terima kasih sudah memesan undangan tema ${v.themeName}.`,
    "",
    "Isi data undangan lewat link berikut (tersimpan otomatis, boleh dicicil):",
    v.url,
    "",
    `Link berlaku sampai ${until}.`,
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    "",
    "Selama belum dikonfirmasi, Anda boleh mengganti ke tema lain dengan harga yang sama. Mohon jangan bagikan link ini ke orang lain.",
    ...(v.login
      ? [
          "",
          `Akun Anda — setelah undangan tayang, masuk ke ${v.login.url} untuk mengubah data, melihat ucapan & RSVP, dan mengirim undangan ke tamu.`,
          `Email: ${v.login.email}`,
          v.login.password
            ? `Kata sandi: ${v.login.password}`
            : "Kata sandi: ada di email pembayaran pertama (lupa? hubungi admin).",
        ]
      : []),
    "",
    `— ${siteConfig.name}`,
  ].join("\n");

  return {
    subject,
    text,
    html: layout({ preheader: `Link pengisian undangan tema ${v.themeName}`, body }),
  };
}

/**
 * Bungkus pesan teks bebas (mis. pesan yang disunting admin) ke tampilan brand.
 * Baris berisi URL saja dijadikan tombol; URL lain di tengah kalimat dijadikan link.
 */
export function plainMessageEmail(v: { subject: string; heading: string; message: string }) {
  const text = v.message.replace(/\*/g, "");
  const urlRe = /(https?:\/\/[^\s]+)/g;
  const blocks = text
    .split(/\n{2,}/)
    .map((para) => {
      const lines = para.split("\n");
      return lines
        .map((line) => {
          const t = line.trim();
          if (/^https?:\/\/\S+$/.test(t))
            return `</p>${button(t, "Buka link")}<p style="margin:10px 0 0;font-size:12px;text-align:center;"><a href="${esc(t)}" style="color:${MAROON};word-break:break-all;">${esc(t)}</a></p><p style="margin:0 0 6px;">`;
          return esc(line).replace(
            urlRe,
            (u) => `<a href="${u}" style="color:${MAROON};word-break:break-all;">${u}</a>`,
          );
        })
        .join("<br>");
    })
    .map((h) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${INK};">${h}</p>`)
    .join("");
  const body = `<tr><td style="padding:30px 28px 18px;font-family:${FONT};color:${INK};">
<h1 style="margin:0 0 16px;font-family:${SERIF};font-weight:normal;font-size:24px;line-height:1.25;color:${INK};">${esc(v.heading)}</h1>
${blocks}
</td></tr>`;
  return { subject: v.subject, text, html: layout({ preheader: v.heading, body }) };
}
