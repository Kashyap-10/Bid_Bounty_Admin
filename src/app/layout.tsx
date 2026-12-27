import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Friends Auction Admin',
  description: 'Admin panel for tournaments, categories, players, matches, stats, and audit log',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="brand">Friends Auction Admin</div>
          <nav className="nav">
            <Link href="/">Dashboard</Link>
            <Link href="/tournaments">Tournaments & Categories</Link>
            <Link href="/players">Players (CSV)</Link>
            <Link href="/matches">Matches, Stats & Audit</Link>
            <Link href="/login">Login</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
