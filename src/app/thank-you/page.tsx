import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function ThankYouPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
      <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-brand-navy/5 text-center max-w-lg w-full">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-4xl font-extrabold text-brand-navy mb-4">Thanks — we'll be in touch.</h1>
        <p className="text-brand-navy/60 text-lg mb-8">
          You have been successfully added to our list. We will notify you as soon as we open the doors for early access.
        </p>
        <Link 
          href="/"
          className="inline-block px-8 py-3 bg-slate-100 text-brand-navy rounded-full font-bold hover:bg-slate-200 transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
