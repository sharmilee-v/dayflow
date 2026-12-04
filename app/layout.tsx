import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display-face",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Dayflow — Make momentum visible",
    template: "%s · Dayflow",
  },
  description:
    "Dayflow is a playful, premium to-do app that turns tiny tasks into visible momentum. Plan your day, build streaks, and finish what matters.",
  applicationName: "Dayflow",
  keywords: ["todo", "tasks", "productivity", "planner", "focus"],
  authors: [{ name: "Dayflow" }],
  openGraph: {
    title: "Dayflow — Make momentum visible",
    description:
      "A playful, premium to-do app. Plan your day, build streaks, and finish what matters.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf6" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0b14" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${display.variable} ${body.variable}`}
    >
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
