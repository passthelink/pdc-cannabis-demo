import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Nav } from "@/components/ui/Nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Paul Ducey Consulting Cannabis Co. — Ops Platform Demo",
  description: "A portfolio demo of a cannabis retail & production operations platform, built on entirely synthetic data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-page text-ink">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
        <footer className="border-t border-hairline px-6 py-4 text-center text-xs text-ink-muted">
          Synthetic demo — all companies, people, and numbers are fictional. Built by Paul Ducey to showcase
          operations-platform architecture patterns.
        </footer>
      </body>
    </html>
  );
}
