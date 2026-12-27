'use client';

import { useState } from 'react';

export default function PlayersImportPage() {
  const [tournamentId, setTournamentId] = useState('');
  const [csv, setCsv] = useState('name,realTeam,role,category,externalId\n');
  const [result, setResult] = useState('');

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    setResult('Importing...');
    const res = await fetch('/api/players/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tournamentId, csv }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      created?: number;
      skipped?: number;
      errors?: string[];
      error?: string;
    };
    if (data.ok) {
      setResult(`Imported ${data.created} players (${data.skipped} duplicates skipped).`);
    } else {
      setResult(`Failed: ${(data.errors ?? [data.error]).join(' | ')}`);
    }
  }

  return (
    <div className="card">
      <h2>Players CSV Import</h2>
      <p className="muted">Columns: name, realTeam, role (BAT/BOWL/AR/WK), category (S, A–F), externalId</p>
      <form onSubmit={handleImport}>
        <label>
          Tournament ID
          <input
            value={tournamentId}
            onChange={(e) => setTournamentId(e.target.value)}
            placeholder="Appwrite tournament document ID"
            required
          />
        </label>
        <label>
          CSV Content
          <textarea rows={8} value={csv} onChange={(e) => setCsv(e.target.value)} required />
        </label>
        <button type="submit">Import Players</button>
      </form>
      {result && <p className="muted">{result}</p>}
    </div>
  );
}
