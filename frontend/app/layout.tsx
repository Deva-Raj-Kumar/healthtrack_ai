import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Activity } from "lucide-react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HealthTrack AI | Understand Your Symptoms",
  description:
    "AI-powered educational symptom checker built with Next.js, FastAPI, MySQL, and Scikit-learn Logistic Regression.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} min-h-screen bg-[#fbfdfc] text-slate-900 antialiased`}
      >
        <div className="flex min-h-screen flex-col md:flex-row">
          <Navbar />

          <div className="flex min-w-0 flex-1 flex-col">
            <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
              {children}
            </main>

            <footer className="py-6 text-center text-xs text-slate-500">
              <div className="inline-flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>
                  HealthTrack AI &copy; 2026 &bull; Educational Prototype Only. Your
                  health, our priority.
                </span>
              </div>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
