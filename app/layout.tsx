import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { PageTransition } from "@/components/shared/page-transition";
import { SoundToggle } from "@/components/shared/sound-toggle";
import { ChristmasAtmosphere } from "@/components/shared/christmas-atmosphere";
import { ProtectedPageRefresh } from "@/components/shared/protected-page-refresh";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Secret Santa 2026 · Class Edition",
  description:
    "A private, thoughtfully matched Secret Santa celebration for the 2026 college class.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Navbar />
        <PageTransition>{children}</PageTransition>
        <Footer />
        <ChristmasAtmosphere />
        <SoundToggle />
        <ProtectedPageRefresh />
      </body>
    </html>
  );
}
