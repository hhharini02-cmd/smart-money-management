import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smart Money Manager",
  description: "AI-Powered Personal Finance Dashboard",
  keywords: ["Finance", "Money Manager", "Budget Tracker", "AI Insights", "Next.js"],
  authors: [{ name: "Smart Money Team" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Smart Money Manager",
    description: "Take control of your finances intelligently.",
    url: "https://smartmoneymanager.com",
    siteName: "Smart Money Manager",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Smart Money Manager",
    description: "Take control of your finances intelligently.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
