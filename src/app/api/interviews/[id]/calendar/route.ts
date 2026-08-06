import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user) return new NextResponse("Unauthorized", { status: 401 });

    const interviewId = params.id;
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        application: { include: { job: { select: { title: true } } } },
        proposedBy: { select: { fullName: true, email: true } }
      }
    });

    if (!interview || !interview.scheduledAt || interview.status !== "CONFIRMED") {
      return new NextResponse("Interview not found or not confirmed", { status: 404 });
    }

    const start = new Date(interview.scheduledAt);
    const end = new Date(start.getTime() + interview.durationMinutes * 60000);

    const formatDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    };

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ONLYVAs//Interview Calendar//EN",
      "BEGIN:VEVENT",
      `UID:${interview.id}@onlyvas.com`,
      `DTSTAMP:${formatDate(new Date())}`,
      `DTSTART:${formatDate(start)}`,
      `DTEND:${formatDate(end)}`,
      `SUMMARY:Interview for ${interview.application.job.title}`,
      `DESCRIPTION:Interview with ${interview.proposedBy.fullName} via ${interview.method}. ${interview.locationOrLink ? '\\nLocation/Link: ' + interview.locationOrLink : ''}`,
      `LOCATION:${interview.locationOrLink || interview.method}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    return new NextResponse(icsContent, {
      headers: {
        "Content-Type": "text/calendar",
        "Content-Disposition": `attachment; filename="interview_${interview.id}.ics"`
      }
    });

  } catch (error) {
    console.error("GET /api/interviews/[id]/calendar error:", error);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
