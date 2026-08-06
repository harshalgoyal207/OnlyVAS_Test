"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUp, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { getPresignedUrl } from "@/lib/r2";

interface VerificationFormProps {
  subjectType: "WORKER" | "AGENCY";
  subjectId: string;
}

export function VerificationForm({ subjectType, subjectId }: VerificationFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    try {
      // 1. Get presigned URL
      const presignedRes = await getPresignedUrl(file.name, file.type);
      if (!presignedRes.url) {
        throw new Error("Failed to get upload URL");
      }

      // 2. Upload to R2
      const uploadRes = await fetch(presignedRes.url, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to upload file");
      }

      // 3. Submit verification
      const verifyRes = await fetch("/api/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectType,
          subjectId,
          documentUrl: presignedRes.key, // store the R2 key or public URL
        }),
      });

      if (!verifyRes.ok) {
        throw new Error("Failed to submit verification request");
      }

      toast.success("Verification documents submitted successfully!");
      setFile(null);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "An error occurred");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verify Your Identity</CardTitle>
        <CardDescription>
          Upload a valid government-issued ID (Passport, Driver's License, or National ID) to receive the Verified badge.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent>
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <label
              htmlFor="document"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <FileUp className="w-8 h-8 mb-2 text-muted-foreground" />
                <p className="mb-2 text-sm text-muted-foreground">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">PDF, JPG, or PNG (MAX. 10MB)</p>
              </div>
              <input
                id="document"
                type="file"
                className="hidden"
                accept=".pdf,image/jpeg,image/png"
                onChange={handleFileChange}
                disabled={isUploading}
              />
            </label>
            {file && (
              <div className="text-sm text-center text-muted-foreground mt-2">
                Selected: {file.name}
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={!file || isUploading}>
            {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Verification
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
