import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import crypto from "crypto";

const s3Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

const uploadSchema = z.object({
  filename: z.string().min(1, "Filename is required"),
  contentType: z.string().min(1, "Content type is required"),
  size: z.number().positive("Size must be greater than 0"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = uploadSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid request body", details: result.error.errors }, { status: 400 });
    }

    const { filename, contentType, size } = result.data;

    // Validate size and type
    const isImage = contentType.startsWith("image/");
    const isVideo = contentType.startsWith("video/");
    
    if (!isImage && !isVideo && contentType !== "application/pdf") {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }

    // 5MB limit for images, 100MB limit for video
    const maxSize = isVideo ? 100 * 1024 * 1024 : 5 * 1024 * 1024;
    
    if (size > maxSize) {
      return NextResponse.json({ error: "File exceeds size limit" }, { status: 400 });
    }

    const extension = filename.split('.').pop() || "";
    const uniqueId = crypto.randomBytes(16).toString("hex");
    const key = `uploads/${session.user.id}/${uniqueId}.${extension}`;

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME || "onlyvas",
      Key: key,
      ContentType: contentType,
      ContentLength: size,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
    const publicUrl = `${process.env.R2_PUBLIC_URL}/${key}`; // e.g. https://pub-xxxx.r2.dev/uploads/...

    return NextResponse.json({ url, publicUrl, key });
  } catch (error) {
    console.error("Presign error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
