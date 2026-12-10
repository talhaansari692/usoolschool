export type EditorialTone = "green" | "blue" | "coral" | "gold" | "linen";

export function EditorialMotif({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`editorial-motif ${className}`}>
      <span />
      <span />
      <span />
    </div>
  );
}
