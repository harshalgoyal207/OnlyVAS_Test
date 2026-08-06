import { auth } from "@/lib/auth";
import { PricingButton } from "./pricing-button";

export default async function PricingPage() {
  const session = await auth();

  return (
    <div className="flex flex-col min-h-screen pt-36 pb-24 relative overflow-hidden bg-slate-50/50">
      <div className="max-w-7xl mx-auto w-full px-6 relative z-10 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter text-brand-navy mb-6">
          Simple, Transparent <span className="text-brand-cyan">Pricing</span>
        </h1>
        <p className="text-lg text-brand-navy/60 max-w-2xl mx-auto mb-16">
          Built for agencies scaling their teams. No hidden fees.
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Tier */}
          <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-10 border border-brand-navy/10 text-left shadow-xl">
            <h3 className="text-2xl font-bold text-brand-navy mb-2">Worker Passport</h3>
            <div className="text-4xl font-extrabold text-brand-cyan mb-6">Free</div>
            <p className="text-brand-navy/60 mb-8 font-medium">For chatters and VAs looking for work.</p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3 font-medium text-brand-navy"><span className="text-green-500">✔</span> Create a verified passport</li>
              <li className="flex items-center gap-3 font-medium text-brand-navy"><span className="text-green-500">✔</span> Take assessments</li>
              <li className="flex items-center gap-3 font-medium text-brand-navy"><span className="text-green-500">✔</span> Apply to unlimited jobs</li>
              <li className="flex items-center gap-3 font-medium text-brand-navy"><span className="text-green-500">✔</span> In-app messaging</li>
            </ul>
            <a href="/register" className="block w-full py-4 text-center rounded-xl bg-brand-navy/5 text-brand-navy font-bold hover:bg-brand-navy/10 transition-colors">
              Create Passport
            </a>
          </div>

          {/* Agency Tier */}
          <div className="bg-brand-navy rounded-[2rem] p-10 border border-brand-navy/10 text-left shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-brand-cyan text-brand-navy text-xs font-bold px-4 py-1 rounded-bl-xl">POPULAR</div>
            <h3 className="text-2xl font-bold text-white mb-2">Agency Platform</h3>
            <div className="text-4xl font-extrabold text-brand-cyan mb-6">$99<span className="text-lg text-white/50 font-medium">/mo</span></div>
            <p className="text-white/60 mb-8 font-medium">Everything an agency needs to hire at scale.</p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3 font-medium text-white"><span className="text-brand-cyan">✔</span> Post unlimited jobs</li>
              <li className="flex items-center gap-3 font-medium text-white"><span className="text-brand-cyan">✔</span> Access Verified Talent pool</li>
              <li className="flex items-center gap-3 font-medium text-white"><span className="text-brand-cyan">✔</span> Kanban Applicant Tracking</li>
              <li className="flex items-center gap-3 font-medium text-white"><span className="text-brand-cyan">✔</span> Request Trial Shifts</li>
            </ul>
            <PricingButton 
              priceId={process.env.STRIPE_PRICE_ID_AGENCY || "price_mock"} 
              plan="AGENCY" 
              isLoggedIn={!!session} 
              userRole={session?.user?.role} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
