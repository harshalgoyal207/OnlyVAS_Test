import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' }
    });

    // Simple CSV generator with correct escaping for quotes/commas
    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      'ID', 'Type', 'Name', 'Email', 'WhatsApp', 'Country', 
      'Role', 'Experience', 'Agency Name', 'Website', 'Hiring Needs', 'Team Size', 'Created At'
    ];
    
    let csv = headers.join(',') + '\n';
    
    leads.forEach(lead => {
      const row = [
        lead.id,
        lead.type,
        lead.name,
        lead.email,
        lead.whatsapp,
        lead.country,
        lead.role,
        lead.experience,
        lead.agencyName,
        lead.website,
        lead.hiringNeeds,
        lead.teamSize,
        lead.createdAt.toISOString()
      ].map(escapeCsv);
      
      csv += row.join(',') + '\n';
    });

    const response = new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="leads_export_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });

    return response;
  } catch (error) {
    console.error("GET export leads error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
