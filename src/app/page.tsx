import Link from 'next/link';

export default function AdminDashboardPage() {
  return (
    <div>
      <h1>Admin Operations</h1>
      <p className="muted">
        Manage tournaments, categories (S, A–F), player CSV imports, match stats, and standings
        recalculation. All mutations are recorded in the audit log.
      </p>
      <div className="grid">
        <div className="card">
          <h3>Tournaments & Categories</h3>
          <p className="muted">Create tournaments and configure S / A–F base prices & increments.</p>
          <Link href="/tournaments">Open →</Link>
        </div>
        <div className="card">
          <h3>Players & CSV Import</h3>
          <p className="muted">Upload CSV rosters with duplicate & category validation.</p>
          <Link href="/players">Open →</Link>
        </div>
        <div className="card">
          <h3>Matches, Stats & Recalculate</h3>
          <p className="muted">Enter or correct match stats, preview points, and recalculate rooms.</p>
          <Link href="/matches">Open →</Link>
        </div>
      </div>
    </div>
  );
}
