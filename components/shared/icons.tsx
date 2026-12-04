type P = { className?: string; size?: number };
const S = ({ size = 18, className, children, fill }: P & { children: React.ReactNode; fill?: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill ? "currentColor" : "none"}
    stroke={fill ? "none" : "currentColor"}
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden
  >
    {children}
  </svg>
);

export const WhatsAppIcon = (p: P) => (
  <S {...p} fill>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.24 8.24 0 0 1 8.24 8.25c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.44.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.29Z" />
  </S>
);
export const PhoneIcon = (p: P) => (
  <S {...p}><path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></S>
);
export const PinIcon = (p: P) => (
  <S {...p}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></S>
);
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => (
  <svg width={p.size ?? 18} height={p.size ?? 18} viewBox="0 0 24 24" className={p.className} aria-hidden
    fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round">
    <path d="M12 20s-7.5-4.6-9.3-9.2C1.4 7.4 3.6 4 7 4c2 0 3.5 1.2 5 3 1.5-1.8 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 15.4 12 20 12 20Z" />
  </svg>
);
export const SearchIcon = (p: P) => (<S {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></S>);
export const SlidersIcon = (p: P) => (
  <S {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></S>
);
export const XIcon = (p: P) => (<S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>);
export const ChevronDown = (p: P) => (<S {...p}><path d="m6 9 6 6 6-6" /></S>);
export const ArrowRight = (p: P) => (<S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>);
export const ArrowLeft = (p: P) => (<S {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></S>);
export const CheckIcon = (p: P) => (<S {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></S>);
export const ClockIcon = (p: P) => (<S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></S>);
export const HomeIcon = (p: P) => (<S {...p}><path d="M4 10.5 12 4l8 6.5V20H4Z" /><path d="M10 20v-5h4v5" /></S>);
export const GridIcon = (p: P) => (<S {...p}><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></S>);
export const SparkIcon = (p: P) => (<S {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></S>);
export const CompareIcon = (p: P) => (<S {...p}><rect x="3.5" y="5" width="7" height="14" rx="1" /><rect x="13.5" y="5" width="7" height="14" rx="1" /></S>);
export const ArrowUpRight = (p: P) => (
  <S {...p}><path d="M7 17 17 7M8 7h9v9" /></S>
);
export const ArrowDown = (p: P) => (
  <S {...p}><path d="M12 5v14M6 13l6 6 6-6" /></S>
);
export const MenuIcon = (p: P) => (
  <S {...p}><path d="M4 7h16M4 12h16M4 17h16" /></S>
);
export const PlusIcon = (p: P) => (<S {...p}><path d="M12 5v14M5 12h14" /></S>);
export const GarageIcon = (p: P) => (
  <S {...p}><path d="M3 20V9l9-5 9 5v11" /><path d="M6.5 20v-6.5h11V20M6.5 16.5h11" /></S>
);
export const ShareIcon = (p: P) => (<S {...p}><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></S>);
export const InfoIcon = (p: P) => (<S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5v.5" /></S>);
export const ShuffleIcon = (p: P) => (<S {...p}><path d="M16 4h4v4M4 20 20 4M20 16v4h-4M14.5 14.5 20 20M4 4l5 5" /></S>);
export const CompassIcon = (p: P) => (<S {...p}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5Z" /></S>);

// ---- site icons (specs, promises, reviews) ----
export const GaugeIcon = (p: P) => (<S {...p}><path d="M4.5 17a8.5 8.5 0 1 1 15 0" /><path d="m12 13 3.5-4" /><circle cx="12" cy="13" r="1.2" /></S>);
export const FuelIcon = (p: P) => (<S {...p}><path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20M4 20h11M5 10h9" /><path d="M14 8h1.5a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 0 3 0V9l-2.5-2.5" /></S>);
export const GearIcon = (p: P) => (<S {...p}><circle cx="6" cy="6" r="1.8" /><circle cx="12" cy="6" r="1.8" /><circle cx="18" cy="6" r="1.8" /><circle cx="6" cy="18" r="1.8" /><circle cx="12" cy="18" r="1.8" /><path d="M6 7.8v8.4M12 7.8v8.4M18 7.8V12H6" /></S>);
export const CalendarIcon = (p: P) => (<S {...p}><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></S>);
export const UserIcon = (p: P) => (<S {...p}><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.2-3.5 3.8-5 7-5s5.8 1.5 7 5" /></S>);
export const SeatIcon = (p: P) => (<S {...p}><path d="M8 4.5c0-.8.7-1.5 1.5-1.5h1c.8 0 1.5.7 1.5 1.5l-.5 8.5H17a2 2 0 0 1 2 2v1H8.5A1.5 1.5 0 0 1 7 14.6Z" /><path d="M7 16v4M18 16v4" /></S>);
export const PaletteIcon = (p: P) => (<S {...p}><path d="M12 20a8 8 0 1 1 8-8c0 2-1.5 3-3 3h-1.8a1.7 1.7 0 0 0-1.2 2.9c.6.7.2 2.1-2 2.1Z" /><circle cx="8" cy="11" r=".8" /><circle cx="11" cy="7.5" r=".8" /><circle cx="15.5" cy="8.5" r=".8" /></S>);
export const StarIcon = (p: P) => (<S {...p} fill><path d="m12 3.2 2.6 5.5 6 .7-4.5 4.1 1.2 5.9L12 16.4l-5.3 3 1.2-5.9-4.5-4.1 6-.7Z" /></S>);
export const QuoteIcon = (p: P) => (<S {...p} fill><path d="M10 6.5C6.6 7.6 4.5 10.2 4.5 13.8V18h5.2v-5H7.3c.2-1.9 1.3-3.2 3.2-4ZM19.5 6.5c-3.4 1.1-5.5 3.7-5.5 7.3V18h5.2v-5h-2.4c.2-1.9 1.3-3.2 3.2-4Z" /></S>);
export const ShieldCheckIcon = (p: P) => (<S {...p}><path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.8 7 9 4.1-1.2 7-4.7 7-9V6Z" /><path d="m9 12 2.2 2.2L15.5 10" /></S>);
export const FileCheckIcon = (p: P) => (<S {...p}><path d="M14 3.5H7.5A1.5 1.5 0 0 0 6 5v14a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V7.5Z" /><path d="M14 3.5v4h4M9.5 14l2 2 3.5-4" /></S>);
export const WalletIcon = (p: P) => (<S {...p}><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17v3" /><rect x="4" y="8" width="16" height="11" rx="2" /><path d="M16 13.5h.5" /></S>);
export const SwapIcon = (p: P) => (<S {...p}><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" /></S>);
export const SteeringIcon = (p: P) => (<S {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2" /><path d="M3.8 10.5c2.6-.6 5.4-.9 8.2-.9s5.6.3 8.2.9M10.3 13.6 7 19.6M13.7 13.6l3.3 6" /></S>);
export const HeadsetIcon = (p: P) => (<S {...p}><path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" /><rect x="3.5" y="13" width="4" height="6" rx="1.5" /><rect x="16.5" y="13" width="4" height="6" rx="1.5" /><path d="M18.5 19c0 1.2-1.5 2-4 2h-1.5" /></S>);
export const TagIcon = (p: P) => (<S {...p}><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0Z" /><circle cx="8" cy="8" r="1.3" /></S>);
export const KeyIcon = (p: P) => (<S {...p}><circle cx="8" cy="15" r="4.5" /><path d="m11.2 11.8 8.3-8.3M16.5 6.5l2.5 2.5M14 9l2 2" /></S>);
export const DocIcon = (p: P) => (<S {...p}><path d="M7 3.5h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" /><path d="M9 12h6M9 15.5h6M9 8.5h3" /></S>);
export const TruckIcon = (p: P) => (<S {...p}><path d="M3 6.5h11v9H3zM14 9.5h3.5l3 3v3H14" /><circle cx="7" cy="17.5" r="1.7" /><circle cx="17" cy="17.5" r="1.7" /></S>);
export const BoltIcon = (p: P) => (<S {...p}><path d="M13 3 5 13.5h6L10 21l8-10.5h-6Z" /></S>);
export const ChevronRight = (p: P) => (<S {...p}><path d="m9 6 6 6-6 6" /></S>);
export const ChevronLeft = (p: P) => (<S {...p}><path d="m15 6-6 6 6 6" /></S>);
export const MinusIcon = (p: P) => (<S {...p}><path d="M5 12h14" /></S>);
export const MailIcon = (p: P) => (<S {...p}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></S>);

// ---- admin ----
export const CarIcon = (p: P) => (<S {...p}><path d="M5 16.5V12l1.8-4.2A2 2 0 0 1 8.6 6.5h6.8a2 2 0 0 1 1.8 1.3L19 12v4.5" /><path d="M3.5 12h17v4.5h-17z" /><circle cx="7.5" cy="16.5" r="1.6" /><circle cx="16.5" cy="16.5" r="1.6" /></S>);
export const UploadIcon = (p: P) => (<S {...p}><path d="M12 15V4.5M7.5 9 12 4.5 16.5 9" /><path d="M4.5 15v3.5a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V15" /></S>);
export const CameraIcon = (p: P) => (<S {...p}><path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3V18H4z" /><circle cx="12" cy="13" r="3.2" /></S>);
export const InboxIcon = (p: P) => (<S {...p}><path d="M4 13.5 6.2 6h11.6L20 13.5V18H4z" /><path d="M4 13.5h4.5l1.2 2h4.6l1.2-2H20" /></S>);
export const CogIcon = (p: P) => (<S {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6" /></S>);
export const BotIcon = (p: P) => (<S {...p}><rect x="5" y="8" width="14" height="10.5" rx="3" /><path d="M12 4.5V8M9.5 13h.01M14.5 13h.01" strokeWidth="2.4" /><path d="M2.5 13v2M21.5 13v2" /></S>);
export const LogoutIcon = (p: P) => (<S {...p}><path d="M14 4.5H6.5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1H14" /><path d="M10.5 12h10M17 8.5l3.5 3.5-3.5 3.5" /></S>);
export const PencilIcon = (p: P) => (<S {...p}><path d="M5 19l1-4L15.5 5.5a2 2 0 0 1 3 3L9 18z" /><path d="M14 7l3 3" /></S>);
export const CopyIcon = (p: P) => (<S {...p}><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" /></S>);
export const TrashIcon = (p: P) => (<S {...p}><path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l.9 12h9.2l.9-12" /></S>);
export const EyeIcon = (p: P) => (<S {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></S>);
