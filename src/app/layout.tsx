import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import { ToastProvider } from "@/providers/ToastProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Finance Analyzer",
    template: "%s · Finance Analyzer",
  },
  description: "Track household spending and understand your month at a glance.",
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <QueryProvider>
          <ToastProvider>
            {/* Suspense boundary: descendants read the month from useSearchParams. */}
            <Suspense fallback={null}>
              <AuthProvider>{children}</AuthProvider>
            </Suspense>
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
