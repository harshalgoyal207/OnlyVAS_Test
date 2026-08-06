"use client";

import { useState } from "react";
import { UploadCloud, Loader2, CheckCircle2, X } from "lucide-react";

export function R2Uploader({
  onUploadSuccess,
  accept = "image/*",
  label = "Upload file",
  endpoint = "profilePicture",
}: {
  onUploadSuccess: (url: string) => void;
  accept?: string;
  label?: string;
  endpoint?: string;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setProgress(0);
    setError("");
    setDone(false);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("endpoint", endpoint);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/uploads/file", true);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      const result = await new Promise<{ url: string }>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              resolve(JSON.parse(xhr.responseText));
            } catch {
              reject(new Error("Invalid response from server"));
            }
          } else {
            try {
              const err = JSON.parse(xhr.responseText);
              reject(new Error(err.error || "Upload failed"));
            } catch {
              reject(new Error(`Upload failed (${xhr.status})`));
            }
          }
        };
        xhr.onerror = () => reject(new Error("Network error — check your connection"));
        xhr.send(formData);
      });

      setProgress(100);
      setDone(true);
      onUploadSuccess(result.url);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="border border-dashed border-brand-navy/20 rounded-xl p-6 bg-slate-50 flex flex-col items-center justify-center min-h-[150px] relative">
      {isUploading ? (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-brand-cyan" />
          <div className="w-48 bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-brand-cyan h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-medium text-brand-navy/60">{progress}% Uploaded</span>
        </div>
      ) : done ? (
        <div className="flex flex-col items-center gap-2 text-emerald-600">
          <CheckCircle2 className="w-8 h-8" />
          <span className="text-sm font-semibold">Upload complete!</span>
        </div>
      ) : (
        <>
          <UploadCloud className="w-10 h-10 text-brand-navy/40 mb-3" />
          <span className="text-sm font-medium text-brand-navy/60 mb-4">{label}</span>
          <label className="bg-brand-navy text-white text-sm px-6 py-2.5 rounded-xl cursor-pointer hover:bg-brand-navy/90 transition-colors">
            Select File
            <input
              type="file"
              className="hidden"
              accept={accept}
              onChange={handleFileChange}
            />
          </label>
        </>
      )}

      {error && (
        <div className="absolute bottom-2 flex items-center gap-1 text-xs text-red-500 font-medium">
          <X className="w-3 h-3" />
          {error}
        </div>
      )}
    </div>
  );
}
