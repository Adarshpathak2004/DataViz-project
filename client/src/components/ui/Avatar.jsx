import { useState } from "react";
import { getInitials } from "@/utils/initials";
import { cn } from "@/utils/cn";

const SIZES = {
  sm: "size-7 text-xs",
  md: "size-9 text-sm",
  lg: "size-11 text-base",
  xl: "size-20 text-2xl",
};

export function Avatar({ name, src, size = "md", className }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (src && !imageFailed) {
    return (
      <img
        src={src}
        alt={name || "Avatar"}
        onError={() => setImageFailed(true)}
        className={cn("shrink-0 rounded-full object-cover", SIZES[size], className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary-wash font-semibold text-primary",
        SIZES[size],
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
