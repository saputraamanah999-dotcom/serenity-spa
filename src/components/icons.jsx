// ============================================================
// Set ikon SVG custom Serenity Spa — satu gaya:
// garis 1.5px, sudut membulat, currentColor, viewBox 24x24.
// Ganti ikon "Sparkles" / bintang berkilau di seluruh situs.
// ============================================================
import React from 'react';

const P = {
  lotus: (
    <>
      <path d="M12 5c1.9 2.4 2.8 4.6 2.8 6.4 0 2.6-1.3 4.4-2.8 4.4s-2.8-1.8-2.8-4.4C9.2 9.6 10.1 7.4 12 5Z" />
      <path d="M5.6 8.4c2.7.6 4.7 1.8 5.9 3.4 1.5 2 1.4 4.3.2 5.2-1.2 1-3.4.3-4.9-1.6-1.2-1.6-1.5-3.9-1.2-7Z" />
      <path d="M18.4 8.4c.3 3.1 0 5.4-1.2 7-1.5 1.9-3.7 2.6-4.9 1.6-1.2-.9-1.3-3.2.2-5.2 1.2-1.6 3.2-2.8 5.9-3.4Z" />
      <path d="M3.5 19.5c2.8 1.2 5.5 1.8 8.5 1.8s5.7-.6 8.5-1.8" />
    </>
  ),
  leaf: (
    <>
      <path d="M19.5 4.5c-8.5 0-13.5 4.6-13.5 11.2 0 1.8.4 3.2 1.1 4.3 6.8-.3 12.4-6 12.4-15.5Z" />
      <path d="M7 20c2-5.2 5.6-9.3 10.3-12" />
    </>
  ),
  stone: (
    <>
      <rect x="4.5" y="16" width="15" height="5" rx="2.5" />
      <rect x="7" y="11.2" width="10" height="4" rx="2" />
      <rect x="9.4" y="6.6" width="5.2" height="3.6" rx="1.8" />
    </>
  ),
  drop: (
    <>
      <path d="M12 3.5c3.2 4 5.2 7.1 5.2 9.8A5.2 5.2 0 0 1 12 18.5a5.2 5.2 0 0 1-5.2-5.2c0-2.7 2-5.8 5.2-9.8Z" />
      <path d="M9.4 13.3c0 1.5 1.1 2.6 2.5 2.6" />
    </>
  ),
  candle: (
    <>
      <rect x="9" y="11" width="6" height="9.5" rx="1.6" />
      <path d="M12 11V8.6" />
      <path d="M12 2.5c1.1 1.2 1.5 2.2 1.1 3.2-.2.6-.6 1.2-1.1 1.9-.5-.7-.9-1.3-1.1-1.9-.4-1 0-2 1.1-3.2Z" />
      <path d="M6.5 20.5h11" />
    </>
  ),
  towel: (
    <>
      <path d="M5 7.5C5 6.1 6.1 5 7.5 5h9C17.9 5 19 6.1 19 7.5v10c0 1.4-1.1 2.5-2.5 2.5h-9A2.5 2.5 0 0 1 5 17.5v-10Z" />
      <path d="M5 14.5h14" />
      <path d="M9 5v9.5" />
    </>
  ),
  room: (
    <>
      <path d="M4 21V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15" />
      <path d="M15 9h3a2 2 0 0 1 2 2v10" />
      <path d="M2.5 21h19" />
      <path d="M10.8 11.5h.01" strokeWidth="2.4" />
    </>
  ),
  tea: (
    <>
      <path d="M5 9.5h11V15a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9.5Z" />
      <path d="M16 11h1.5a2.4 2.4 0 0 1 0 4.8H16" />
      <path d="M8.7 6.8c-.7-1 .7-1.7 0-2.8M11.8 6.8c-.7-1 .7-1.7 0-2.8" />
      <path d="M3.5 20.5h16" />
    </>
  ),
  baby: (
    <>
      <circle cx="12" cy="13" r="6.2" />
      <path d="M12 6.8c0-2.4 1.4-3.8 3.3-3.8" />
      <path d="M9.6 12.3h.01M14.4 12.3h.01" strokeWidth="2.2" />
      <path d="M10.4 15.6c1 .7 2.2.7 3.2 0" />
    </>
  ),
  pregnant: (
    <>
      <circle cx="13.2" cy="4.6" r="1.9" />
      <path d="M12.2 8.3c2.7 0 4.9 2 4.9 4.5 0 1.8-1 3.3-2.6 4.1v4.6H9.7v-2.9c-1.5-.6-2.6-2-2.6-3.8 0-.9.3-1.7.8-2.4" />
    </>
  ),
  foot: (
    <>
      <path d="M9.2 20.6c-1.9-.5-3.2-1.9-3.2-3.7 0-1.4.6-2.5 1.3-3.6.8-1.2 1.2-2.6 1.2-4.5C8.5 5.6 10 4 12 4s3.5 1.6 3.5 4.8c0 1.9.4 3.3 1.2 4.5.7 1.1 1.3 2.2 1.3 3.6 0 1.8-1.3 3.2-3.2 3.7-1 .3-2 .4-2.8.4-.8 0-1.8-.1-2.8-.4Z" />
      <path d="M12 8h.01M12 11h.01M12 14h.01" strokeWidth="2.2" />
    </>
  ),
  face: (
    <>
      <circle cx="12" cy="12" r="7.2" />
      <path d="M9 11.4h1.3M13.7 11.4H15" />
      <path d="M10.9 15c.7.4 1.5.4 2.2 0" />
      <path d="M8.3 5.2C9 3.9 10.4 3 12 3s3 .9 3.7 2.2" />
    </>
  ),
  back: (
    <>
      <path d="M7 20.5v-4.2C7 13.8 6 12.4 6 10a6 6 0 0 1 12 0c0 2.4-1 3.8-1 6.3v4.2" />
      <path d="M9.4 12.6c.8.6 1.7.9 2.6.9s1.8-.3 2.6-.9" />
    </>
  ),
  couple: (
    <>
      <path d="M8.7 19.7S3.5 16 3.5 12.1c0-2.2 1.7-3.9 3.7-3.9.6 0 1.2.2 1.5.6.3-.4.9-.6 1.5-.6 2 0 3.7 1.7 3.7 3.9 0 3.9-5.2 7.6-5.2 7.6Z" />
      <path d="M15.3 21s5.2-3.7 5.2-7.6c0-2.2-1.7-3.9-3.7-3.9-.6 0-1.2.2-1.5.6-.3-.4-.9-.6-1.5-.6-1.2 0-2.3.8-3.1 2" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M8.5 3.5V8M15.5 3.5V8" />
    </>
  ),
  calendarHeart: (
    <>
      <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M8.5 3.5V8M15.5 3.5V8" />
      <path d="M12 18.6s-3.2-2.1-3.2-4.4c0-1.1.9-2 2-2 .4 0 .9.2 1.2.6.3-.4.8-.6 1.2-.6 1.1 0 2 .9 2 2 0 2.3-3.2 4.4-3.2 4.4Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.4-6.5-10.2A6.5 6.5 0 0 1 12 4.3a6.5 6.5 0 0 1 6.5 6.5C18.5 15.6 12 21 12 21Z" />
      <circle cx="12" cy="10.8" r="2.3" />
    </>
  ),
  voucher: (
    <>
      <rect x="3.5" y="7" width="17" height="10" rx="2.2" />
      <path d="M9.3 14.7l5.4-5.4" />
      <path d="M8.6 9.6h.01M15.4 14.4h.01" strokeWidth="2.4" />
    </>
  ),
  crown: (
    <>
      <path d="M4.5 17.5 3.5 8l4.6 3.1L12 5.5l3.9 5.6L20.5 8l-1 9.5h-15Z" />
      <path d="M6 20.5h12" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M12 4a8 8 0 0 1 8 8 8 8 0 0 1-8 8c-1.3 0-2.6-.3-3.7-.9L4 20.5l1.4-4.2A8 8 0 0 1 12 4Z" />
      <path d="M9.6 9.3c.4-.4 1-.5 1.3-.1l.7.9c.2.3.2.6-.1.9l-.5.5c.4 1 1.2 1.8 2.2 2.2l.5-.5c.3-.3.6-.3.9-.1l.9.7c.4.3.4.9-.1 1.3-1.5 1.3-3.9.6-5.5-1-1.6-1.6-2.3-4-1-5.5Z" />
    </>
  ),
  qris: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1.2" />
      <rect x="14" y="4" width="6" height="6" rx="1.2" />
      <rect x="4" y="14" width="6" height="6" rx="1.2" />
      <path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5M14.5 19.5h1" />
    </>
  ),
  cash: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="2.2" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6.6 10.2v3.6M17.4 10.2v3.6" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M6.5 15h4" />
    </>
  ),
  home: (
    <>
      <path d="M4.5 10.5 12 4l7.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19v-8.5Z" />
      <path d="M9.5 20.5v-5.5h5v5.5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M5 20c.8-3.4 3.6-5.3 7-5.3s6.2 1.9 7 5.3" />
    </>
  ),
  arrowUp: (
    <>
      <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </>
  ),
  external: (
    <>
      <path d="M14 5h5v5" />
      <path d="M19 5l-7.5 7.5" />
      <path d="M9.5 6.5H7A2.5 2.5 0 0 0 4.5 9v8A2.5 2.5 0 0 0 7 19.5h8a2.5 2.5 0 0 0 2.5-2.5v-2.5" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
  chat: (
    <>
      <path d="M12 4.5c4.7 0 8 3 8 6.8s-3.3 6.8-8 6.8c-1 0-2-.1-2.9-.4L5 19.5l1.3-3.4c-1.4-1.2-2.3-2.9-2.3-4.8 0-3.8 3.3-6.8 8-6.8Z" />
      <path d="M9.5 11.5h.01M12 11.5h.01M14.5 11.5h.01" strokeWidth="2.2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 5 6.2v5.4c0 4.4 3 8.1 7 9.4 4-1.3 7-5 7-9.4V6.2L12 3.5Z" />
      <path d="M9.2 11.8l2 2 3.6-3.6" />
    </>
  ),
};

const VALID = Object.keys(P);

// Ikon kompatibel dengan pola lucide (menerima size & className).
export default function Icon({ name, size = 20, strokeWidth = 1.5, className = '', ...rest }) {
  const paths = P[name];
  if (!paths) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths}
    </svg>
  );
}

// Wrapper agar bisa dipakai langsung menggantikan komponen lucide
// (mis. pada konfigurasi menu: { icon: icon('lotus') }).
export const icon = (name) => (props) => <Icon name={name} {...props} />;

export const ICON_NAMES = VALID;
