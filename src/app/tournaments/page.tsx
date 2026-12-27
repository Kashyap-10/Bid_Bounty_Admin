'use client';

import { useState } from 'react';

export default function TournamentsPage() {
  const [name, setName] = useState('');
  const [format, setFormat] = useState('T20');
  const [message, setMessage] = useState('');

  async function createTournament(e: React.FormEvent) {
    e.preventDefault();
    setMessage('Creating...');
    const res = await fetch('/api/tournaments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, format }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string; tournament?: { $id: string } };
    setMessage(
      data.ok
        ? `Created tournament ${data.tournament?.$id} with default categories S, A–F.`
        : `Error: ${data.error}`,
    );
  }

  return (
    <div className="card">
      <h2>Create Tournament & Default Categories (S, A–F)</h2>
      <form onSubmit={createTournament}>
        <label>
          Tournament Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Friends T20 Premier League"
            required
          />
        </label>
        <label>
          Format
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="T20">T20</option>
            <option value="ODI">ODI</option>
            <option value="TEST">TEST</option>
          </select>
        </label>
        <button type="submit">Create Tournament</button>
      </form>
      {message && <p className="muted">{message}</p>}
    </div>
  );
}
