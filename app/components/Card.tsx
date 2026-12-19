import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  children: ReactNode;
}
export function Card({ title, children }: CardProps) {
  return (
    <div className="border-t border-rule py-6">
      {title && <h3 className="mb-3">{title}</h3>}
      {children}
    </div>
  );
}
