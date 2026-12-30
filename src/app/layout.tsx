import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import { ToastProvider } from "@/providers/ToastProvider";

// Display face carries headings and the big money figures; Figtree is the quiet body face.
const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const body = Figtree({
  variable: "--font-figtree",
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
  themeColor: "#0d2b25",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} antialiased`} suppressHydrationWarning>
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
