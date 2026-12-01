import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Alex_Brush,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const alexBrush = Alex_Brush({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "AURELIA | Fine Jewelry — Timeless Designs for Your Precious Moments",
  description:
    "Discover Aurelia Fine Jewelry. Ethically sourced diamonds, handcrafted 18k gold rings, necklaces, earrings, bracelets, and heirloom gifts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${alexBrush.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#FFFFFF] font-sans text-[#241E18] antialiased selection:bg-[#91744B]/20 selection:text-[#241E18]">
        {children}
      </body>
    </html>
  );
}
