import type { ReactNode } from "react";

export default function EmptyState({ judul, children }: { judul: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <strong>{judul}</strong>
      {children}
    </div>
  );
}
