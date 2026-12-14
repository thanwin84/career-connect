export default function AuroraGridBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Radially masked architectural hairline grid */}
      <div className="absolute inset-0 bg-architectural-grid" />

      {/* Top-left royal blue aurora wash */}
      <div className="absolute -top-28 left-[18%] w-[26rem] h-72 rounded-full bg-blue-600/15 dark:bg-blue-600/25 blur-3xl" />

      {/* Top-right indigo aurora wash */}
      <div className="absolute top-6 right-[16%] w-80 h-64 rounded-full bg-indigo-500/15 dark:bg-indigo-500/25 blur-3xl" />

      {/* Bottom-center soft sky glow */}
      <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[30rem] h-44 rounded-full bg-sky-400/15 dark:bg-sky-500/15 blur-3xl" />
    </div>
  );
}
