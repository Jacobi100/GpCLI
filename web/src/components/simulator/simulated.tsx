/** Every hypothetical figure sits inside one of these: dashed, and labelled. */
export function Simulated({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border-2 border-dashed border-input p-4 sm:p-5">
      <p className="text-sm font-medium text-muted-foreground">Simulated, not your actual result</p>
      <div role="status" className="mt-3">{children}</div>
    </div>
  );
}
