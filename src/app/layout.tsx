import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import "./globals.css";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://glamour-shop-ten.vercel.app"),

  title: { default: "Glamour | Skincare & Makeup", template: "%s | Glamour" },
  description:
    "Gentle skincare and easy-wear makeup, chosen for real routines.",

     icons: {
    icon: "/icon.svg",
  },

  
openGraph: {
  title: "Glamour | Makeup & Skincare",
  description:
    "Discover makeup, skincare products, and beauty essentials at Glamour.",
  url: "https://glamour-shop-ten.vercel.app",
  siteName: "Glamour",
  locale: "en_US",
  type: "website",
},

twitter: {
  card: "summary_large_image",
  title: "Glamour | Makeup & Skincare",
  description: "Your beauty and skincare destination.",
},

};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${inter.variable} ${playfair.variable} flex min-h-screen flex-col bg-cream font-sans text-cocoa antialiased`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cocoa focus:px-4 focus:py-2 focus:text-cream"
        >
          Skip to content
        </a>
        <AnnouncementBar />
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
