import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-cairo",
});

const siteUrl = "https://madar-3xmo.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "مَدار | منصة عربية للفكر والحوار والفلسفة والمعرفة",
    template: "%s | مَدار",
  },
  description:
    "مَدار منصة عربية مستقلة للفكر والحوار والفلسفة والمعرفة؛ تنشر مقالات وتأملات وأسئلة للنقاش وتفتح مساحة لتبادل الآراء والأفكار.",
  applicationName: "مَدار",
  keywords: [
    "مَدار", "منصة فكرية", "منصة عربية للفكر والحوار", "الفكر والحوار",
    "الفلسفة", "مقالات فلسفية", "مقالات فكرية", "أسئلة فلسفية",
    "نقاش فلسفي", "مناظرات فكرية", "الحوار الثقافي", "تبادل الأفكار",
    "الصدق والكذب", "الحقيقة والكذب", "المعرفة", "التفكير النقدي",
  ],
  authors: [{ name: "مَدار" }],
  creator: "مَدار",
  alternates: { canonical: "/" },
  verification: {
    google: "irtG0cdwcWQ6o5hKQOy_EKZjXDAVJtNS75iqu6i-p0Q",
  },
  openGraph: {
    type: "website",
    locale: "ar_JO",
    siteName: "مَدار",
    title: "مَدار | منصة عربية للفكر والحوار والفلسفة والمعرفة",
    description:
      "مساحة عربية مستقلة تلتقي فيها الأفكار والأسئلة؛ مقالات فلسفية وفكرية وحوار مفتوح.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "مَدار | منصة الفكر والحوار",
    description: "مساحة عربية مستقلة للفكر والحوار والفلسفة والمعرفة.",
  },
  robots: { index: true, follow: true },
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
