import { CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface VerifiedBadgeProps {
  className?: string;
  size?: number;
  text?: string;
}

export function VerifiedBadge({ className, size = 16, text }: VerifiedBadgeProps) {
  return (
    <div className={cn("inline-flex items-center text-blue-500", className)} title="Verified Identity">
      <CheckCircle size={size} className="fill-blue-500 text-white" />
      {text && <span className="ml-1.5 text-sm font-medium">{text}</span>}
    </div>
  );
}
