import { ShieldCheck, Building2, Star } from "lucide-react";
import { db } from "@/lib/db";
import Link from "next/link";

export default async function AgenciesPage() {
  const employers = await db.user.findMany({
    where: { role: "EMPLOYER" },
    select: {
      id: true,
      name: true,
      company: true,
      country: true,
    },
    take: 20,
  });

  return (
    <div className="flex flex-col min-h-screen pt-36 pb-24 relative overflow-hidden bg-slate-50/50">
      <div className="max-w-7xl mx-auto w-full px-6 relative z-10 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter text-brand-navy mb-6">
          Verified <span className="text-brand-cyan">Agencies</span>
        </h1>
        <p className="text-lg text-brand-navy/60 max-w-2xl mx-auto mb-16">
          Discover the top creator agencies actively hiring chatters and virtual assistants.
        </p>

        {employers.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-12 border border-brand-navy/10 text-center shadow-xl max-w-2xl mx-auto">
            <Building2 className="w-12 h-12 text-brand-navy/30 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-brand-navy mb-2">No Agencies Found</h3>
            <p className="text-brand-navy/60 font-medium">Be the first agency to join OnlyVAs and hire elite talent.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 text-left">
            {employers.map((emp) => (
              <div key={emp.id} className="bg-white/80 backdrop-blur-xl rounded-[1.5rem] p-6 border border-brand-navy/10 shadow-lg hover:shadow-xl transition-shadow flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-brand-cyan/10 rounded-xl flex items-center justify-center font-bold text-brand-cyan text-xl">
                    {(emp.company || emp.name || "A").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </div>
                </div>
                <h3 className="text-xl font-bold text-brand-navy line-clamp-1">{emp.company || emp.name || "Agency"}</h3>
                <p className="text-brand-navy/60 text-sm font-medium mb-6">
                  {emp.country || "Global"}
                </p>
                <div className="mt-auto">
                  <Link href="/register" className="block w-full py-2.5 text-center rounded-lg bg-brand-navy/5 text-brand-navy font-bold text-sm hover:bg-brand-navy/10 transition-colors">
                    View Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
