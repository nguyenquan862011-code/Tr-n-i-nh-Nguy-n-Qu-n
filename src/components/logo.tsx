interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "full" | "icon" | "compact";
  showTagline?: boolean;
}

export function Logo({
  className = "",
  size = "md",
  variant = "full",
  showTagline = false,
}: LogoProps) {
  const sizeMap = {
    sm: { icon: 30, text: "text-sm sm:text-base", sub: "text-[9px]" },
    md: { icon: 36, text: "text-base sm:text-lg", sub: "text-[10px]" },
    lg: { icon: 48, text: "text-2xl", sub: "text-xs" },
    xl: { icon: 60, text: "text-3xl", sub: "text-sm" },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Official THPT Tam Giang Emblem Badge */}
      <div className="relative shrink-0 flex items-center justify-center">
        <img
          src="/logo-tamgiang.png"
          alt="Logo Trường THPT Tam Giang"
          width={currentSize.icon}
          height={currentSize.icon}
          style={{ width: `${currentSize.icon}px`, height: `${currentSize.icon}px` }}
          className="rounded-full object-contain ring-2 ring-[#A794FF]/70 shadow-sm transition-transform duration-300 hover:scale-105 bg-white"
          loading="eager"
        />
      </div>

      {/* Brand Wordmark */}
      {variant !== "icon" && (
        <div className="flex flex-col leading-none">
          <div
            className={`font-bold tracking-tight whitespace-nowrap ${currentSize.text} text-inherit`}
          >
            <span>Trường THPT</span>
            <span className="text-[#22B88D] font-extrabold ml-1">Tam Giang</span>
          </div>
          {showTagline ? (
            <span
              className={`font-mono tracking-wider text-indigo-200/85 uppercase mt-1 ${currentSize.sub}`}
            >
              Phòng Thí Nghiệm Vật Lý Số
            </span>
          ) : (
            <span className="text-inherit opacity-75 text-[10px] mt-0.5 font-medium tracking-tight whitespace-nowrap">
              Phòng Thí Nghiệm Vật Lý Số
            </span>
          )}
        </div>
      )}
    </div>
  );
}
