/* Ornamen SVG Nampan Sangjit — diporting dari desain referensi (hak milik pemilik,
 * lihat ASSET-AUDIT.md). Dibuat ulang dari markup referensi; jangan diedit manual
 * tanpa membandingkan dengan .reference/janiva-barongsai/svg/. */
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

/** Kotak hantaran berpita (kepala nampan kisah, latar desktop). */
export function GiftBox(p: P) {
  return (
    <svg viewBox="0 0 120 92" aria-hidden overflow="visible" {...p}>
      <rect x="6" y="14" width="108" height="70" rx="7" fill="#2f8f83" stroke="#1d5f57" />
      <rect x="10" y="10" width="100" height="66" rx="7" fill="#e9a6a6" stroke="#b96e6e" />
      <rect x="4" y="4" width="112" height="60" rx="8" fill="#a5152a" stroke="#7d0d1e" />
      <g transform="translate(22 18)" fill="none" stroke="#c99a4b" strokeWidth="1.3">
        <circle r="4" />
        <path d="M0 -8 C5 -8 5 -3 0 -3 C-5 -3 -5 -8 0 -8 M0 8 C5 8 5 3 0 3 C-5 3 -5 8 0 8 M-8 0 C-8 5 -3 5 -3 0 C-3 -5 -8 -5 -8 0 M8 0 C8 5 3 5 3 0 C3 -5 8 -5 8 0" />
      </g>
      <g transform="translate(32 40)" fill="none" stroke="#c99a4b" strokeWidth="1.3">
        <circle r="4" />
        <path d="M0 -8 C5 -8 5 -3 0 -3 C-5 -3 -5 -8 0 -8 M0 8 C5 8 5 3 0 3 C-5 3 -5 8 0 8 M-8 0 C-8 5 -3 5 -3 0 C-3 -5 -8 -5 -8 0 M8 0 C8 5 3 5 3 0 C3 -5 8 -5 8 0" />
      </g>
      <g transform="translate(52 18)" fill="none" stroke="#c99a4b" strokeWidth="1.3">
        <circle r="4" />
        <path d="M0 -8 C5 -8 5 -3 0 -3 C-5 -3 -5 -8 0 -8 M0 8 C5 8 5 3 0 3 C-5 3 -5 8 0 8 M-8 0 C-8 5 -3 5 -3 0 C-3 -5 -8 -5 -8 0 M8 0 C8 5 3 5 3 0 C3 -5 8 -5 8 0" />
      </g>
      <g transform="translate(62 40)" fill="none" stroke="#c99a4b" strokeWidth="1.3">
        <circle r="4" />
        <path d="M0 -8 C5 -8 5 -3 0 -3 C-5 -3 -5 -8 0 -8 M0 8 C5 8 5 3 0 3 C-5 3 -5 8 0 8 M-8 0 C-8 5 -3 5 -3 0 C-3 -5 -8 -5 -8 0 M8 0 C8 5 3 5 3 0 C3 -5 8 -5 8 0" />
      </g>
      <g transform="translate(82 18)" fill="none" stroke="#c99a4b" strokeWidth="1.3">
        <circle r="4" />
        <path d="M0 -8 C5 -8 5 -3 0 -3 C-5 -3 -5 -8 0 -8 M0 8 C5 8 5 3 0 3 C-5 3 -5 8 0 8 M-8 0 C-8 5 -3 5 -3 0 C-3 -5 -8 -5 -8 0 M8 0 C8 5 3 5 3 0 C3 -5 8 -5 8 0" />
      </g>
      <g transform="translate(92 40)" fill="none" stroke="#c99a4b" strokeWidth="1.3">
        <circle r="4" />
        <path d="M0 -8 C5 -8 5 -3 0 -3 C-5 -3 -5 -8 0 -8 M0 8 C5 8 5 3 0 3 C-5 3 -5 8 0 8 M-8 0 C-8 5 -3 5 -3 0 C-3 -5 -8 -5 -8 0 M8 0 C8 5 3 5 3 0 C3 -5 8 -5 8 0" />
      </g>
      <path d="M60 4 V64" stroke="#c99a4b" strokeWidth="5" />
      <path
        d="M60 34 C44 18 36 32 60 34 C84 32 76 18 60 34 C50 46 48 54 44 58 M60 34 C70 46 72 54 76 58"
        fill="none"
        stroke="#f0d08c"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Piring giok berisi kue (kepala nampan kisah). */
export function JadePlatter(p: P) {
  return (
    <svg viewBox="0 0 110 92" aria-hidden overflow="visible" {...p}>
      <path
        d="M10 46 C10 16 34 6 56 6 C82 6 102 22 102 46 C102 72 82 88 56 88 C30 88 10 74 10 46 Z"
        fill="#3c8a6f"
        stroke="#235b48"
        strokeWidth="1.5"
      />
      <path
        d="M14 46 H98 M30 14 C44 34 44 60 30 80 M84 14 C70 34 70 60 84 80"
        stroke="#2b6b56"
        strokeWidth="1.2"
        fill="none"
      />
      <ellipse cx="56" cy="47" rx="35" ry="28" fill="#b81f33" stroke="#7d0d1e" strokeWidth="1.6" />
      <ellipse
        cx="56"
        cy="47"
        rx="29"
        ry="22"
        fill="none"
        stroke="#e7808a"
        strokeWidth="1.4"
        strokeDasharray="3 4"
      />
      <path
        d="M56 30 L68 38 V55 L56 64 L44 55 V38 Z M56 30 V22 M68 38 L77 32 M68 55 L77 61 M56 64 V72 M44 55 L35 61 M44 38 L35 32"
        fill="none"
        stroke="#f3b3b5"
        strokeWidth="1.8"
      />
      <circle cx="56" cy="47" r="5" fill="#f3b3b5" />
    </svg>
  );
}

/** Kipas bulat bergagang (kepala nampan hari baik & galeri). */
export function RoundFan(p: P) {
  return (
    <svg viewBox="0 0 92 124" aria-hidden overflow="visible" {...p}>
      <rect x="42" y="74" width="8" height="42" rx="4" fill="#5a1a1e" stroke="#c99a4b" />
      <circle cx="46" cy="44" r="41" fill="#f6ebdd" stroke="#a5152a" strokeWidth="4" />
      <circle cx="46" cy="44" r="36" fill="none" stroke="#c99a4b" strokeWidth="1" />
      <path d="M16 62 C30 58 40 50 52 34" stroke="#6d4a35" strokeWidth="2" fill="none" />
      <g transform="translate(56 32)">
        <ellipse
          rx="8"
          ry="11"
          cy="-8"
          transform="rotate(0)"
          fill="#e9a6a6"
          stroke="#b85f6c"
          strokeWidth="0.8"
        />
        <ellipse
          rx="8"
          ry="11"
          cy="-8"
          transform="rotate(72)"
          fill="#e9a6a6"
          stroke="#b85f6c"
          strokeWidth="0.8"
        />
        <ellipse
          rx="8"
          ry="11"
          cy="-8"
          transform="rotate(144)"
          fill="#e9a6a6"
          stroke="#b85f6c"
          strokeWidth="0.8"
        />
        <ellipse
          rx="8"
          ry="11"
          cy="-8"
          transform="rotate(216)"
          fill="#e9a6a6"
          stroke="#b85f6c"
          strokeWidth="0.8"
        />
        <ellipse
          rx="8"
          ry="11"
          cy="-8"
          transform="rotate(288)"
          fill="#e9a6a6"
          stroke="#b85f6c"
          strokeWidth="0.8"
        />
        <circle r="4.5" fill="#c99a4b" />
      </g>
      <path d="M30 56 C24 46 30 42 38 50 Z M40 48 C44 58 38 62 32 56 Z" fill="#2f8f83" />
      <path d="M46 116 V122" stroke="#c99a4b" strokeWidth="2" />
    </svg>
  );
}

/** Amplop merah 囍 (kepala nampan angpau, kartu kirim kado). */
export function Angpau(p: P) {
  return (
    <svg viewBox="0 0 64 92" aria-hidden overflow="visible" {...p}>
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="89"
        rx="4"
        fill="#a5152a"
        stroke="#c99a4b"
        strokeWidth="1.6"
      />
      <path d="M2 4 H62 V22 Q32 42 2 22 Z" fill="#8a0f21" stroke="#c99a4b" strokeWidth="1.4" />
      <circle cx="32" cy="33" r="9" fill="#c99a4b" />
      <g transform="translate(25.6 27) scale(0.128)" stroke="#8a0f21" strokeWidth="8" fill="none">
        <path d="M8 13 H44 M26 4 V24 M12 24 H40 M56 13 H92 M74 4 V24 M60 24 H88 M4 58 H96" />
        <rect x="13" y="31.5" width="26" height="12" />
        <rect x="61" y="31.5" width="26" height="12" />
        <rect x="10" y="68" width="32" height="23" />
        <rect x="58" y="68" width="32" height="23" />
      </g>
      <path
        d="M14 76 C20 66 26 74 32 64 C38 74 44 66 50 76"
        fill="none"
        stroke="#e9a6a6"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** Bingkai piring bermotif peoni untuk foto mempelai. */
export function PhotoRing(p: P) {
  return (
    <svg viewBox="0 0 300 300" aria-hidden overflow="visible" {...p}>
      <defs>
        <radialGradient id="ns-piring" cx="0.42" cy="0.36" r="0.7">
          <stop offset="0.55" stopColor="#fffaf2" />
          <stop offset="0.86" stopColor="#f6e6d6" />
          <stop offset="1" stopColor="#d9bfa9" />
        </radialGradient>
      </defs>
      <path
        fillRule="evenodd"
        d="M150 2 A148 148 0 1 1 149.9 2 Z M150 50 A100 100 0 1 0 150.1 50 Z"
        fill="url(#ns-piring)"
      />
      <circle cx="150" cy="150" r="146" fill="none" stroke="#c99a4b" strokeWidth="3" />
      <circle cx="150" cy="150" r="137" fill="none" stroke="#2f8f83" strokeWidth="6" />
      <circle cx="150" cy="150" r="102" fill="none" stroke="#c99a4b" strokeWidth="2.5" />
      <circle cx="150" cy="150" r="107" fill="none" stroke="#e9a6a6" strokeWidth="4" />
      <g transform="rotate(0 150 150)">
        <g transform="translate(150 28)">
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(0)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(72)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(144)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(216)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(288)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <circle r="2.8" fill="#f0c971" />
        </g>
      </g>
      <g transform="rotate(15 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#2f8f83"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(30 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#7bb8a6"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(45 150 150)">
        <g transform="translate(150 28)">
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(0)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(72)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(144)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(216)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(288)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <circle r="2.8" fill="#f0c971" />
        </g>
      </g>
      <g transform="rotate(60 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#2f8f83"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(75 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#7bb8a6"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(90 150 150)">
        <g transform="translate(150 28)">
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(0)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(72)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(144)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(216)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(288)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <circle r="2.8" fill="#f0c971" />
        </g>
      </g>
      <g transform="rotate(105 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#2f8f83"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(120 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#7bb8a6"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(135 150 150)">
        <g transform="translate(150 28)">
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(0)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(72)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(144)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(216)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(288)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <circle r="2.8" fill="#f0c971" />
        </g>
      </g>
      <g transform="rotate(150 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#2f8f83"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(165 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#7bb8a6"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(180 150 150)">
        <g transform="translate(150 28)">
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(0)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(72)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(144)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(216)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(288)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <circle r="2.8" fill="#f0c971" />
        </g>
      </g>
      <g transform="rotate(195 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#2f8f83"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(210 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#7bb8a6"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(225 150 150)">
        <g transform="translate(150 28)">
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(0)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(72)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(144)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(216)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(288)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <circle r="2.8" fill="#f0c971" />
        </g>
      </g>
      <g transform="rotate(240 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#2f8f83"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(255 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#7bb8a6"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(270 150 150)">
        <g transform="translate(150 28)">
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(0)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(72)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(144)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(216)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(288)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <circle r="2.8" fill="#f0c971" />
        </g>
      </g>
      <g transform="rotate(285 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#2f8f83"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(300 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#7bb8a6"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(315 150 150)">
        <g transform="translate(150 28)">
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(0)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(72)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(144)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(216)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <ellipse
            rx="4.6"
            ry="6.6"
            cy="-5.2"
            transform="rotate(288)"
            fill="#e48f97"
            stroke="#b5485a"
            strokeWidth="0.6"
          />
          <circle r="2.8" fill="#f0c971" />
        </g>
      </g>
      <g transform="rotate(330 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#2f8f83"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
      <g transform="rotate(345 150 150)">
        <path
          d="M150 20 C142 24 143 33 150 37 C157 33 158 24 150 20 Z"
          fill="#7bb8a6"
          stroke="#1f6b62"
          strokeWidth="0.6"
        />
      </g>
    </svg>
  );
}

/** Cangkir teh dari atas (wadah angka hitung mundur). */
export function TeaBowl(p: P) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden overflow="visible" {...p}>
      <defs>
        <radialGradient id="ns-teh" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#a4601f" />
          <stop offset="1" stopColor="#6d350f" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="#fff8ee" stroke="#c99a4b" strokeWidth="2" />
      <circle
        cx="60"
        cy="60"
        r="51.5"
        fill="none"
        stroke="#e48f97"
        strokeWidth="5"
        strokeDasharray="9 7.2"
      />
      <circle cx="60" cy="60" r="46" fill="#f6e2cf" stroke="#2f8f83" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="41" fill="url(#ns-teh)" stroke="#d8b08a" strokeWidth="1.5" />
      <path
        d="M34 44 A34 34 0 0 1 58 28"
        stroke="#f3cf9a"
        strokeOpacity="0.7"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Satu kelopak simetris kertas gunting (dipakai 8× dengan pencerminan). */
export const PAPERCUT_D =
  "M14.8 6.1 L24.0 0.0 L44.0 0.0 C43.2 8.4 64.8 12.6 66.0 0.0 L86.0 0.0 C85.3 11.2 119.0 15.7 120.0 0.0 L142.0 0.0 C141.7 9.9 159.6 11.2 160.0 0.0 L176.0 0.0 C196.0 3.4 200.0 28.1 186.5 36.3 C200.7 46.3 201.1 73.2 191.2 79.2 C193.9 90.4 174.7 109.2 157.5 106.2 C161.3 121.6 141.0 136.2 124.5 124.5 L113.1 113.1 C120.8 105.0 107.2 93.2 100.4 100.4 L84.9 84.9 C95.2 73.1 68.2 52.4 60.8 60.8 L46.7 46.7 C54.7 36.9 36.5 24.6 31.1 31.1 L17.0 17.0 Z M40.7 16.8 C68.2 9.0 82.2 17.5 77.6 32.1 C70.4 45.7 54.6 41.9 40.7 16.8 Z M96.1 39.8 C105.2 24.3 124.1 21.9 125.6 33.6 C138.4 31.9 139.9 48.2 131.2 54.3 C133.0 64.9 120.4 75.2 112.6 65.0 C103.2 72.3 91.6 57.2 96.1 39.8 Z M159.2 47.1 C168.8 56.5 159.3 79.4 145.9 79.2 C154.3 73.6 161.2 57.1 159.2 47.1 Z M169.3 30.6 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 Z M140.2 100.9 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 Z M123.9 23.0 C133.0 16.3 146.6 20.6 148.7 31.6 C141.7 35.3 130.0 32.4 123.9 23.0 Z M107.4 65.8 C118.3 62.9 129.4 71.8 127.5 82.8 C119.6 83.7 109.8 76.9 107.4 65.8 Z";
export const PAPERCUT_M = [
  "matrix(1.0000 0.0000 0.0000 1.0000 0.0000 0.0000)",
  "matrix(0.0000 1.0000 1.0000 -0.0000 0.0000 0.0000)",
  "matrix(-1.0000 0.0000 0.0000 1.0000 0.0000 0.0000)",
  "matrix(-0.0000 1.0000 -1.0000 -0.0000 0.0000 0.0000)",
  "matrix(1.0000 0.0000 0.0000 -1.0000 0.0000 0.0000)",
  "matrix(0.0000 -1.0000 1.0000 0.0000 0.0000 0.0000)",
  "matrix(-1.0000 -0.0000 0.0000 -1.0000 0.0000 0.0000)",
  "matrix(-0.0000 -1.0000 -1.0000 0.0000 0.0000 0.0000)",
];
