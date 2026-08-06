import { ShieldCheck, Zap, Users, Search } from "lucide-react";

export default function HowItWorksPage() {
  const steps = [
    {
      icon: <Users className="w-8 h-8 text-brand-cyan" />,
      title: "Create a Passport",
      desc: "Workers create a rich profile highlighting their skills, experience, and PC infrastructure.",
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-brand-cyan" />,
      title: "Get Verified",
      desc: "Undergo our 4-step ID and portfolio verification process to earn your Verified Badge.",
    },
    {
      icon: <Search className="w-8 h-8 text-brand-cyan" />,
      title: "Get Matched",
      desc: "Agencies post jobs and search for talent. Apply with one click, or get invited directly.",
    },
    {
      icon: <Zap className="w-8 h-8 text-brand-cyan" />,
      title: "Trial & Hire",
      desc: "Complete a paid trial shift, pass the interview, and get hired. Build your reputation!",
    }
  ];

  return (
    <div className="flex flex-col min-h-screen pt-36 pb-24 relative overflow-hidden bg-slate-50/50">
      <div className="max-w-7xl mx-auto w-full px-6 relative z-10 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter text-brand-navy mb-6">
          How OnlyVAs <span className="text-brand-cyan">Works</span>
        </h1>
        <p className="text-lg text-brand-navy/60 max-w-2xl mx-auto mb-16">
          The fastest way to connect elite remote talent with top-tier creator agencies.
        </p>

        <div className="grid md:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <div key={i} className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-8 border border-brand-navy/10 text-center shadow-xl">
              <div className="w-16 h-16 mx-auto bg-brand-cyan/10 rounded-2xl flex items-center justify-center mb-6">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-brand-navy mb-4">{step.title}</h3>
              <p className="text-brand-navy/60 font-medium">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
