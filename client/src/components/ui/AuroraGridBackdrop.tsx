export default function AuroraGridBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Radially masked architectural hairline grid */}
      <div className="absolute inset-0 bg-architectural-grid" />

      {/* Subtle neutral monochrome studio glow */}
      <div className="absolute -top-28 left-[18%] w-[26rem] h-72 rounded-full bg-zinc-900/[0.04] dark:bg-white/[0.04] blur-3xl" />

      <div className="absolute top-6 right-[16%] w-80 h-64 rounded-full bg-zinc-500/[0.05] dark:bg-zinc-400/[0.04] blur-3xl" />

      <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[30rem] h-44 rounded-full bg-zinc-400/[0.04] dark:bg-white/[0.03] blur-3xl" />
    </div>
  );
}
