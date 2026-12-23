"use client";

import { useState } from "react";
import Image from "next/image";
import { FiShield } from "react-icons/fi";

// Renders post cover image cleanly with resilient fallback if URL is missing or fails
export default function HealthPostImage({
  src,
  alt,
  className = "h-48 w-full object-cover",
  containerClassName = "relative overflow-hidden bg-primary-soft/60",
  badge,
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const isValid = Boolean(src) && failedSrc !== src;

  return (
    <div className={containerClassName}>
      {isValid ? (
        <Image
          src={src}
          alt={alt || "Health awareness post"}
          width={900}
          height={520}
          unoptimized
          onError={() => setFailedSrc(src)}
          className={className}
        />
      ) : (
        <div
          className={`flex flex-col items-center justify-center gap-2 text-primary/70 ${className}`}
        >
          <FiShield className="h-9 w-9" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Health Precaution
          </span>
        </div>
      )}
      {badge}
    </div>
  );
}
