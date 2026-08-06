import { Award } from "lucide-react";
import { cn } from "@/lib/utils";

interface AssessmentBadgeProps {
  badge: "BRONZE" | "SILVER" | "GOLD" | "PLATINUM" | string;
  category: string;
  className?: string;
}

export function AssessmentBadge({ badge, category, className }: AssessmentBadgeProps) {
  const colors: Record<string, string> = {
    BRONZE: "bg-orange-100 text-orange-800 border-orange-200",
    SILVER: "bg-slate-100 text-slate-700 border-slate-300",
    GOLD: "bg-yellow-100 text-yellow-800 border-yellow-300",
    PLATINUM: "bg-cyan-50 text-cyan-800 border-cyan-300",
  };

  return (
    <div className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border", colors[badge] || colors.BRONZE, className)}>
      <Award className="w-3 h-3 mr-1" />
      {category}
    </div>
  );
}
