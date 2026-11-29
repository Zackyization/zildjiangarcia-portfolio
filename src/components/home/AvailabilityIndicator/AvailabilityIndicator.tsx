type AvailabilityStatus =
  | "building-at-google"
  | "actively-looking"
  | "open-to-opportunities"
  | "unavailable"
  | "on-break";

interface AvailabilityIndicatorProps {
  status?: AvailabilityStatus;
}

const statusConfig: Record<
  AvailabilityStatus,
  { label: string; dotClass: string; pulse: boolean }
> = {
  "building-at-google": {
    label: "Building at Google, open to cool ideas",
    dotClass: "bg-primary",
    pulse: true,
  },
  "actively-looking": {
    label: "Actively looking for work",
    dotClass: "bg-[#1a955b]",
    pulse: true,
  },
  "open-to-opportunities": {
    label: "Open to opportunities",
    dotClass: "bg-[#e7c238]",
    pulse: false,
  },
  unavailable: {
    label: "Currently heads down",
    dotClass: "bg-primary",
    pulse: false,
  },
  "on-break": {
    label: "On break",
    dotClass: "bg-[#858585]",
    pulse: false,
  },
};

export function AvailabilityIndicator({
  status = "building-at-google",
}: AvailabilityIndicatorProps) {
  const config = statusConfig[status];

  return (
    <div className="inline-flex items-center gap-3 rounded-full liquid-glass px-4 py-2">
      <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
        {config.pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${config.dotClass}`}
          />
        )}
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${config.dotClass}`}
        />
      </span>
      <span className="font-outfit text-xs md:text-sm font-medium text-primary-text">
        {config.label}
      </span>
    </div>
  );
}
