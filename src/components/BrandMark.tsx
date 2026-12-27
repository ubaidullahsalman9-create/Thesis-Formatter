export function BrandMark({
  size = 30,
  variant = "navy",
}: {
  size?: number;
  variant?: "navy" | "light";
}) {
  const bg = variant === "navy" ? "#172554" : "#FFFFFF";
  const frame = variant === "navy" ? "#F8FAFC" : "#172554";
  const accent = variant === "navy" ? "#818CF8" : "#4338CA";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="7" fill={bg} />
      {/* Left alignment guide bar */}
      <rect x="7" y="7" width="2.5" height="18" rx="1.25" fill={accent} />
      {/* Structured heading & body alignment lines */}
      <rect x="12" y="8" width="13" height="2.4" rx="1.2" fill={frame} />
      <rect x="12" y="13.5" width="11" height="2" rx="1" fill={frame} fillOpacity="0.85" />
      <rect x="12" y="18" width="13" height="2" rx="1" fill={frame} fillOpacity="0.85" />
      <rect x="12" y="22.5" width="8.5" height="2" rx="1" fill={frame} fillOpacity="0.85" />
    </svg>
  );
}
