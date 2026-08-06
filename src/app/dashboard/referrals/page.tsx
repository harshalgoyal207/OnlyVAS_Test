import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { CopyButton } from "./copy-button";
import { QRCode } from "./qr-code";

export default async function ReferralsDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Get staff member and their tracking stats
  const staff = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      referrals: true,
      referralClicks: true,
    }
  });

  if (!staff) redirect("/login");

  // If they don't have a tracking code, generate one (usually admin does this, but self-serve fallback)
  let trackingCode = staff.trackingCode;
  if (!trackingCode) {
    trackingCode = staff.name?.toLowerCase().replace(/[^a-z0-9]/g, '') || `staff-${staff.id.substring(0, 5)}`;
    await db.user.update({
      where: { id: staff.id },
      data: { trackingCode }
    });
  }

  const clicks = staff.referralClicks.length;
  
  // Unique visitors based on distinct IP addresses
  const uniqueIps = new Set(staff.referralClicks.map(c => c.ipAddress).filter(Boolean));
  const uniqueVisitors = uniqueIps.size;
  
  const signups = staff.referrals.length;
  const conversionRate = uniqueVisitors > 0 ? ((signups / uniqueVisitors) * 100).toFixed(1) : "0.0";
  
  const trackingUrl = `https://onlyvas.com/r/${trackingCode}`;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-brand-navy">Referral Tracking</h1>
        <p className="text-brand-navy/60">Share your unique link and track your performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Link Section */}
        <div className="bg-white p-6 rounded-2xl border border-brand-navy/10 shadow-sm">
          <h2 className="text-lg font-bold text-brand-navy mb-4">Your Tracking Link</h2>
          <div className="flex items-center gap-2 mb-6">
            <input 
              readOnly 
              value={trackingUrl} 
              className="flex-1 bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 font-mono text-sm text-brand-navy outline-none"
            />
            <CopyButton text={trackingUrl} />
          </div>
          
          <h2 className="text-lg font-bold text-brand-navy mb-4">Your QR Code</h2>
          <div className="flex justify-center p-4 bg-slate-50 rounded-xl border border-brand-navy/5">
            <QRCode url={trackingUrl} />
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-brand-navy/10 shadow-sm flex flex-col justify-center">
            <p className="text-sm font-bold text-brand-navy/60 uppercase tracking-wider mb-1">Total Clicks</p>
            <p className="text-4xl font-extrabold text-brand-cyan">{clicks}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-brand-navy/10 shadow-sm flex flex-col justify-center">
            <p className="text-sm font-bold text-brand-navy/60 uppercase tracking-wider mb-1">Unique Visitors</p>
            <p className="text-4xl font-extrabold text-brand-navy">{uniqueVisitors}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-brand-navy/10 shadow-sm flex flex-col justify-center">
            <p className="text-sm font-bold text-brand-navy/60 uppercase tracking-wider mb-1">Signups</p>
            <p className="text-4xl font-extrabold text-green-500">{signups}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-brand-navy/10 shadow-sm flex flex-col justify-center">
            <p className="text-sm font-bold text-brand-navy/60 uppercase tracking-wider mb-1">Conversion Rate</p>
            <p className="text-4xl font-extrabold text-brand-navy">{conversionRate}%</p>
          </div>
        </div>
      </div>
      
      {/* Recent Clicks Table */}
      <div className="bg-white rounded-2xl border border-brand-navy/10 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-brand-navy/10">
          <h2 className="text-lg font-bold text-brand-navy">Recent Clicks</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-brand-navy/60 font-medium">
              <tr>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Browser / Device</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Referer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-navy/5">
              {staff.referralClicks.slice(0, 10).map((click) => (
                <tr key={click.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4">{click.clickedAt.toLocaleString()}</td>
                  <td className="px-6 py-4 font-medium">{click.browser} on {click.device}</td>
                  <td className="px-6 py-4">{click.country}</td>
                  <td className="px-6 py-4 text-brand-navy/60">{click.referer !== "Direct" ? click.referer : "Direct Link"}</td>
                </tr>
              ))}
              {staff.referralClicks.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-brand-navy/50">No clicks yet. Start sharing your link!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
