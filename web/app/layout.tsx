import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sports Companion",
  description: "Your AI Sports Companion"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">Sports Companion</Link>
          <nav>
            <Link href="/onboarding">Onboarding</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/chat">Chat</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
