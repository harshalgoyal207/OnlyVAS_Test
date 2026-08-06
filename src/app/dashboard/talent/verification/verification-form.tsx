"use client";

import { useState } from "react";
import { submitVerification } from "@/actions/verification";
import { Loader2, Upload, FileCheck } from "lucide-react";
import { UploadDropzone } from "@/lib/uploadthing";

export function VerificationForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [documentUrl, setDocumentUrl] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!documentUrl) return;

    setIsLoading(true);
    await submitVerification(documentUrl);
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {documentUrl ? (
        <div className="border-2 border-green-500/20 bg-green-50 rounded-xl p-8 text-center flex flex-col items-center">
          <FileCheck className="w-10 h-10 text-green-500 mb-2" />
          <span className="font-bold text-green-800">Document Uploaded Successfully</span>
          <span className="text-xs text-green-600/70 mt-1">Ready to submit for review</span>
          <button 
            type="button" 
            onClick={() => setDocumentUrl("")} 
            className="text-xs text-red-500 hover:underline mt-4"
          >
            Remove & Upload Different File
          </button>
        </div>
      ) : (
        <div className="border border-dashed border-brand-navy/20 rounded-xl overflow-hidden bg-slate-50 min-h-[200px]">
          <UploadDropzone
            endpoint="verificationDocument"
            onClientUploadComplete={(res) => {
              if (res && res[0]) {
                setDocumentUrl(res[0].url);
              }
            }}
            onUploadError={(error: Error) => {
              alert(`Upload failed: ${error.message}`);
            }}
            appearance={{
              container: "p-6 w-full h-full min-h-[200px] border-none",
              label: "text-brand-cyan hover:text-brand-cyan/80",
              allowedContent: "text-brand-navy/60 text-xs",
              button: "bg-brand-navy text-white text-sm px-6 py-2.5 rounded-xl mt-4",
            }}
          />
        </div>
      )}

      <button 
        type="submit"
        disabled={isLoading || !documentUrl}
        className="w-full bg-brand-cyan text-brand-navy px-8 py-3 rounded-xl font-bold hover:bg-brand-cyan/90 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
      >
        {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
        {isLoading ? "Submitting..." : "Submit for Verification"}
      </button>
    </form>
  );
}
