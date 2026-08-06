"use server";

import { db } from "@/lib/db";

export async function joinWaitlist(formData: FormData) {
  try {
    const type = formData.get("type") as string;
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    
    const data: any = { type, name, email };

    if (type === "WORKER") {
      data.whatsapp = formData.get("whatsapp") as string;
      data.role = formData.get("role") as string;
    } else {
      data.agencyName = formData.get("agencyName") as string;
      data.hiringNeeds = formData.get("hiringNeeds") as string;
    }

    await db.interestRegistration.create({ data });

    return { success: true };
  } catch (error) {
    console.error("Failed to join waitlist:", error);
    return { success: false, error: "Failed to submit" };
  }
}
