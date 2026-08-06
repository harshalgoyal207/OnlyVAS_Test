import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardIndex() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Redirect users to their specific dashboards based on their role
  if (session.user.role === "ADMIN") {
    redirect("/dashboard/admin");
  } else if (session.user.role === "EMPLOYER") {
    redirect("/dashboard/employer/jobs");
  } else {
    redirect("/dashboard/talent");
  }
}
