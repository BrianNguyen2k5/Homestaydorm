import type { ReactNode } from "react";

export function DialogSurface({
  children,
  className,
  label,
  backdropClassName = "",
}: {
  children: ReactNode;
  className: string;
  label: string;
  backdropClassName?: string;
}) {
  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center overflow-y-auto overscroll-contain bg-black/50 p-4 ${backdropClassName}`}
    >
      <div
        aria-label={label}
        aria-modal="true"
        className={`my-auto shrink-0 ${className}`}
        role="dialog"
      >
        {children}
      </div>
    </div>
  );
}

export function DialogCloseButton({
  className,
  glyph,
  onClick,
}: {
  className?: string;
  glyph?: "×" | "✕";
  onClick: () => void;
}) {
  return (
    <button
      aria-label="Đóng hộp thoại"
      className={className}
      onClick={onClick}
      type="button"
    >
      {glyph ?? (
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      )}
    </button>
  );
}
