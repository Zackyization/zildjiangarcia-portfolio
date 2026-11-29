import type { Metadata } from "next";
import { Sulphur_Point, Outfit } from "next/font/google";
import { Navbar } from "@/components/Navbar/Navbar";
import { Footer } from "@/components/Footer/Footer";
import { PersonStructuredData } from "@/components/StructuredData/StructuredData";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { LiquidGlassFilter } from "@/components/ui/LiquidGlassFilter";
import { LiquidAmbientField } from "@/components/home/LiquidAmbientField";
import { LiquidCursor } from "@/components/motion/LiquidCursor";
import "./globals.css";

const sulphurPoint = Sulphur_Point({
  variable: "--font-sulphur-point",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('zj-theme');
    var theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL("https://zildjiangarcia.dev"),
  title: {
    default: "Zildjian Garcia - Product Engineer & UI/UX Designer",
    template: "Zildjian Garcia - %s",
  },
  description:
    "Hey there, I'm Zildjian, you can call me Zee Jay. Product Engineer and UI/UX Designer building at Google in Singapore.",
  keywords: [
    "Product Engineer",
    "UI/UX Designer",
    "Design Engineering",
    "Google",
    "React",
    "TypeScript",
    "Next.js",
    "Figma",
    "Singapore",
    "Portfolio",
  ],
  authors: [{ name: "Zildjian Garcia", url: "https://zildjiangarcia.dev" }],
  creator: "Zildjian Garcia",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://zildjiangarcia.dev",
    siteName: "Zildjian Garcia's Portfolio",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "Zildjian Garcia - Product Engineer & UI/UX Designer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <PersonStructuredData />
      </head>
      <body
        className={`${sulphurPoint.variable} ${outfit.variable} antialiased`}
      >
        <ThemeProvider>
          <LiquidGlassFilter />
          <LiquidAmbientField />
          <LiquidCursor />
          <div className="relative z-10 min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
