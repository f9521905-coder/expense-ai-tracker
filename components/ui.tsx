// 共用的小元件與圖示
type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const IconChevronLeft = ({ className = "h-5 w-5" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

export const IconChevronRight = ({ className = "h-5 w-5" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M9 18l6-6-6-6" />
  </svg>
);

export const IconList = ({ className = "h-6 w-6" }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="4" y="4" width="16" height="16" rx="4" />
    <path d="M8 9h8M8 12.5h8M8 16h5" />
  </svg>
);

export const IconChart = ({ className = "h-6 w-6" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M5 20V11M12 20V5M19 20v-6" />
  </svg>
);

export const IconSend = ({ className = "h-5 w-5" }: IconProps) => (
  <svg {...base} strokeWidth={2.2} className={className}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

export const IconSparkle = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 2.5z" />
    <path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" opacity=".6" />
  </svg>
);

export const IconLogout = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l5-5-5-5M15 12H4" />
  </svg>
);

// 記帳人頭像：依名字固定配一個柔和色
const AVATAR_TONES = [
  "bg-sky-100 text-sky-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-orange-100 text-orange-700",
];

export function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  const tone = AVATAR_TONES[h % AVATAR_TONES.length];
  const dim = size === "md" ? "h-9 w-9 text-sm" : "h-5 w-5 text-[10px]";
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${tone} ${dim}`}>
      {[...name][0]?.toUpperCase()}
    </span>
  );
}
