"use client";

import { useState } from "react";
import Image from "next/image";
import { Stethoscope } from "lucide-react";

interface Props {
  size?: number;
  className?: string;
  withText?: boolean;
}

/**
 * Brand mark for "Ask Med".
 * Renders /logo.png if available, falls back to a Stethoscope icon mark.
 * To set the real logo: drop a PNG/SVG at frontend/public/logo.png
 */
export default function Logo({ size = 32, className = "", withText = false }: Props) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      {imgError ? (
        <span
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-sm"
          style={{ width: size, height: size }}
          aria-hidden
        >
          <Stethoscope style={{ width: size * 0.55, height: size * 0.55 }} />
        </span>
      ) : (
        <Image
          src="/logo.png"
          alt="Ask Med"
          width={size}
          height={size}
          className="rounded-xl"
          onError={() => setImgError(true)}
          priority
        />
      )}
      {withText ? (
        <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Ask Med
        </span>
      ) : null}
    </div>
  );
}
