export function calculateBadge(score: number): string | null {
  // Platinum (≥95%), Gold (≥85%), Silver (≥70%), Bronze (≥50%)
  if (score >= 95) return "PLATINUM";
  if (score >= 85) return "GOLD";
  if (score >= 70) return "SILVER";
  if (score >= 50) return "BRONZE";
  return null;
}
