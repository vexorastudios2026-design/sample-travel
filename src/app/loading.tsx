export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[55vh] w-full flex-col items-center justify-center gap-3 bg-[#FAF8F4] px-4 py-16"
    >
      <div className="h-8 w-8 rounded-full border-2 border-[#DFD7C8] border-t-[#0F2A2E] animate-spin" />
      <p className="text-xs font-medium text-[#4F6468]">Loading...</p>
    </div>
  );
}
