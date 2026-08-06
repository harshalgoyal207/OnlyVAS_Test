import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export async function GET(
  req: NextRequest,
  { params }: { params: { code: string } }
) {
  const code = params.code.toLowerCase();

  // 1. Find the staff member with this tracking code
  const staff = await db.user.findUnique({
    where: { trackingCode: code }
  });

  if (!staff) {
    // If not found, just redirect to home
    return NextResponse.redirect(new URL("/", req.url));
  }

  // 2. Extract visitor info
  const ipAddress = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "Unknown";
  const userAgent = req.headers.get("user-agent") || "Unknown";
  const referer = req.headers.get("referer") || "Direct";
  
  // Basic parsing for browser/os/device (can be expanded with a robust library later if needed)
  let browser = "Unknown";
  let os = "Unknown";
  let device = "Desktop";

  if (userAgent.includes("Mobile")) device = "Mobile";
  else if (userAgent.includes("Tablet")) device = "Tablet";

  if (userAgent.includes("Chrome")) browser = "Chrome";
  else if (userAgent.includes("Safari")) browser = "Safari";
  else if (userAgent.includes("Firefox")) browser = "Firefox";
  else if (userAgent.includes("Edge")) browser = "Edge";

  if (userAgent.includes("Windows")) os = "Windows";
  else if (userAgent.includes("Mac OS")) os = "MacOS";
  else if (userAgent.includes("Linux")) os = "Linux";
  else if (userAgent.includes("Android")) os = "Android";
  else if (userAgent.includes("iOS") || userAgent.includes("iPhone")) os = "iOS";

  // We could use geo-ip for country, but for now we leave it unknown or grab from Cloudflare headers if deployed there
  const country = req.headers.get("cf-ipcountry") || "Unknown";

  // 3. Log the click asynchronously to avoid blocking the redirect
  try {
    await db.referralClick.create({
      data: {
        trackingCode: code,
        staffId: staff.id,
        ipAddress,
        country,
        browser,
        device,
        os,
        referer,
        landingPage: req.url,
      }
    });
  } catch (error) {
    console.error("Failed to log referral click:", error);
  }

  // 4. Set cookie and redirect
  const response = NextResponse.redirect(new URL("/register", req.url));
  
  response.cookies.set("onlyvas_referral_code", code, {
    maxAge: 60 * 60 * 24 * 90, // 90 days
    path: "/",
    httpOnly: true, // Secure, cannot be read by JS
    sameSite: "lax",
  });

  return response;
}
