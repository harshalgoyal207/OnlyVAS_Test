import { ShieldCheck, User2, Star } from "lucide-react";
import { db } from "@/lib/db";
import Link from "next/link";

export default async function TalentPage() {
  const workers = await db.user.findMany({
    where: { role: "WORKER" },
    select: {
      id: true,
      name: true,
      workerProfile: true,
      verification: true,
      reviewsReceived: {
        select: { rating: true }
      }
    },
    take: 20,
  });

  return (
    <div className="flex flex-col min-h-screen pt-36 pb-24 relative overflow-hidden bg-slate-50/50">
      <div className="max-w-7xl mx-auto w-full px-6 relative z-10 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter text-brand-navy mb-6">
          Hire Elite <span className="text-brand-cyan">Talent</span>
        </h1>
        <p className="text-lg text-brand-navy/60 max-w-2xl mx-auto mb-16">
          Browse verified chatters, virtual assistants, and remote experts ready to join your agency.
        </p>

        {workers.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-12 border border-brand-navy/10 text-center shadow-xl max-w-2xl mx-auto">
            <User2 className="w-12 h-12 text-brand-navy/30 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-brand-navy mb-2">No Talent Found</h3>
            <p className="text-brand-navy/60 font-medium">Check back soon for new applicants!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 text-left">
            {workers.map((worker) => {
              const totalReviews = worker.reviewsReceived.length;
              const avgRating = totalReviews > 0 
                ? (worker.reviewsReceived.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
                : null;

              return (
                <div key={worker.id} className="bg-white/80 backdrop-blur-xl rounded-[1.5rem] p-6 border border-brand-navy/10 shadow-lg hover:shadow-xl transition-shadow flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-brand-cyan/10 rounded-xl flex items-center justify-center font-bold text-brand-cyan text-xl">
                      {(worker.name || "T").charAt(0).toUpperCase()}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {worker.verification?.status === "VERIFIED" && (
                        <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">
                          <ShieldCheck className="w-3 h-3" /> Verified
                        </div>
                      )}
                      {avgRating && (
                        <div className="flex items-center gap-1 bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-1 rounded-full text-xs font-bold">
                          <Star className="w-3 h-3 fill-current" /> {avgRating} ({totalReviews})
                        </div>
                      )}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-brand-navy line-clamp-1">{worker.name || "Anonymous Talent"}</h3>
                  <p className="text-brand-navy/60 text-sm font-medium mb-6">
                    {worker.workerProfile?.skills || "No skills listed"}
                  </p>
                  <div className="mt-auto">
                    <Link href="/register" className="block w-full py-2.5 text-center rounded-lg bg-brand-navy text-white font-bold text-sm hover:bg-brand-navy/90 transition-colors">
                      View Passport
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
