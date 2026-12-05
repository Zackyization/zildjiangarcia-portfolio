import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Navbar } from "@/components/Navbar/Navbar";
import { Footer } from "@/components/Footer/Footer";
import { PersonStructuredData } from "@/components/StructuredData/StructuredData";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('zj-theme');
    var theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
    document.documentElement.dataset.theme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#0a0a0a');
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
    "Zildjian Garcia (Zee Jay) is a Product Engineer and UI/UX Designer building at Google in Singapore.",
  keywords: [
    "Zildjian Garcia",
    "Zee Jay",
    "Product Engineer",
    "Software Engineer",
    "Solution Architect",
    "Cloud Architect",
    "UI/UX Designer",
    "Design Systems",
    "Google",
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
        <meta name="theme-color" content="#0a0a0a" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <PersonStructuredData />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:bg-[var(--ink-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--bg-base)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
