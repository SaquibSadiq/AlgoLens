import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AccentProvider } from "@/lib/accent-theme";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EBF1F6" },
    { media: "(prefers-color-scheme: dark)", color: "#12151B" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://algolens.dev"),
  title: {
    default: "AlgoLens - Interactive Neumorphic DSA Visualizer",
    template: "%s | AlgoLens",
  },
  description:
    "Master Data Structures & Algorithms with tactile neumorphic interactions, fluid spring animations, real-time comparisons, and multi-language implementations.",
  keywords: [
    "Data Structures",
    "Algorithms",
    "DSA Visualizer",
    "Interactive Algorithm Visualization",
    "Sorting Algorithms",
    "Searching Algorithms",
    "Graph Algorithms",
    "Dynamic Programming",
    "Binary Trees",
    "Neumorphic UI",
    "Computer Science Learning",
  ],
  authors: [{ name: "Mohammed Saquib Sadiq", url: "https://github.com/saquibsadiq" }],
  creator: "Mohammed Saquib Sadiq",
  publisher: "Mohammed Saquib Sadiq",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/icon.svg",
    apple: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
  },
  openGraph: {
    title: "AlgoLens - Interactive Neumorphic DSA Visualizer",
    description:
      "Master Data Structures & Algorithms with tactile neumorphic interactions, fluid spring animations, and real-time execution tracking.",
    type: "website",
    locale: "en_US",
    url: "https://algolens.dev",
    siteName: "AlgoLens",
    images: [
      {
        url: "/icon.svg",
        width: 1200,
        height: 630,
        alt: "AlgoLens - Interactive DSA Visualizer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AlgoLens - Interactive Neumorphic DSA Visualizer",
    description:
      "Master Data Structures & Algorithms with tactile neumorphic interactions, fluid spring animations, and real-time execution tracking.",
    creator: "@saquibsadiq",
    images: ["/icon.svg"],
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground transition-colors duration-300`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AccentProvider>
            {children}
          </AccentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
