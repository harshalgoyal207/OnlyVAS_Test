import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SmoothScrolling from "@/components/smooth-scrolling";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CustomCursor from "@/components/custom-cursor";
import Preloader from "@/components/preloader";
import { LoadingProvider } from "@/components/loading-context";

import { auth } from "@/lib/auth";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "OnlyVAS - Premium Creator Ecosystem",
  description: "The elite network for creators and top-tier talent.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans min-h-screen flex flex-col bg-brand-light`} suppressHydrationWarning>
        <LoadingProvider>
          <div className="fixed inset-0 bg-grid-pattern pointer-events-none z-0 opacity-30" />
          <Preloader />
          <CustomCursor />
          <SmoothScrolling>
            <Navbar session={session} />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </SmoothScrolling>
        </LoadingProvider>
      </body>
    </html>
  );
}
