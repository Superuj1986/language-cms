import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  children: ReactNode;
}

export function Card({ title, children }: CardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      {title && (
        <h3 className="mb-3 text-base font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </h3>
      )}
      <div>{children}</div>
    </div>
  );
}
