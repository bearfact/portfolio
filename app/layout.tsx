import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { INTRO_BOOT_SCRIPT } from "./ui/intro-boot";
import SiteNav from "./ui/site-nav";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "DigDays | Joseph Crone",
    template: "%s | Joseph Crone",
  },
  description:
    "I'm Joseph Crone, a hands-on engineering leader who still ships full products. See my work on Dogleg Live, Green Chef and RedJade.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The boot script may add data-intro to <html> before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
      </head>
      <body className={inter.className}>
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
