import React from "react";

interface SectionContainerProps {
  id?: string;
  theme?: "light" | "dark" | "overlay";
  telemetry?: string;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
}

export function SectionContainer({
  id,
  theme = "light",
  telemetry,
  title,
  subtitle,
  children,
  className = "",
  containerClassName = "",
}: SectionContainerProps) {
  const themeClass =
    theme === "dark"
      ? "theme-dark bg-surface-base text-token-primary"
      : theme === "overlay"
      ? "theme-overlay text-token-primary"
      : "theme-light bg-surface-base text-token-primary";

  return (
    <section
      id={id}
      className={`relative py-16 sm:py-24 md:py-28 transition-colors duration-300 ${themeClass} ${className}`}
    >
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${containerClassName}`}>
        {(telemetry || title || subtitle) && (
          <div className="mb-12 md:mb-16">
            {telemetry && (
              <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
                {telemetry}
              </span>
            )}
            {title && (
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.015em] text-token-primary leading-[1.18]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="font-sans text-base sm:text-lg text-token-muted mt-3 max-w-2xl font-normal leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {children}
      </div>
    </section>
  );
}

