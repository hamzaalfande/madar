import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://madar-3xmo.vercel.app"),
  title: {
    default: "مَدار | منصة الفكر والحوار",
    template: "%s | مَدار",
  },
  description:
    "مساحة فكرية للحوار والمعرفة وتبادل الآراء، حيث تلتقي الأسئلة بالأفكار.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ar_JO",
    siteName: "مَدار",
    title: "مَدار | منصة الفكر والحوار",
    description: "مساحة فكرية للحوار والمعرفة وتبادل الآراء، حيث تلتقي الأسئلة بالأفكار.",
    url: "https://madar-3xmo.vercel.app",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={cairo.className}>{children}</body>
    </html>
  );
}
