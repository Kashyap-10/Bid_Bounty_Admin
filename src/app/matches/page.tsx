'use client';

import { useState } from 'react';
import { calculateFantasyPoints, type RawMatchStats } from '@shared/scoring';

const INITIAL_STATS: RawMatchStats = {
  runs: 0,
  fours: 0,
  sixes: 0,
  wickets: 0,
  maidenOvers: 0,
  catchesOrStumpings: 0,
  runOuts: 0,
};

export default function MatchesAndStatsPage() {
  const [matchId, setMatchId] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [tournamentId, setTournamentId] = useState('');
  const [reason, setReason] = useState('');
  const [raw, setRaw] = useState<RawMatchStats>(INITIAL_STATS);
  const [status, setStatus] = useState('');

  const previewPoints = calculateFantasyPoints(raw);

  async function saveStat(e: React.FormEvent) {
    e.preventDefault();
    setStatus('Saving stat...');
    const res = await fetch('/api/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId, playerId, raw, reason }),
    });
    const data = (await res.json()) as { ok: boolean; points?: number; error?: string };
    setStatus(data.ok ? `Saved (${data.points} pts) & logged.` : `Error: ${data.error}`);
  }

  async function triggerRecalculate() {
    if (!tournamentId) {
      setStatus('Enter a tournament ID to recalculate.');
      return;
    }
    setStatus('Triggering scoring function...');
    const res = await fetch('/api/recalculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tournamentId, reason }),
    });
    const data = (await res.json()) as { ok: boolean; executionId?: string; error?: string };
    setStatus(data.ok ? `Recalculate queued (${data.executionId}).` : `Error: ${data.error}`);
  }

  function updateField(key: keyof RawMatchStats, value: string) {
    setRaw((prev) => ({ ...prev, [key]: Math.max(0, Number(value) || 0) }));
  }

  return (
    <div>
      <div className="card">
        <h2>Match Stat Entry & Corrections</h2>
        <p className="muted">Preview points (Default T20): <strong>{previewPoints}</strong></p>
        <form onSubmit={saveStat}>
          <div className="grid">
            <label>
              Match ID
              <input value={matchId} onChange={(e) => setMatchId(e.target.value)} required />
            </label>
            <label>
              Player ID
              <input value={playerId} onChange={(e) => setPlayerId(e.target.value)} required />
            </label>
          </div>
          <div className="grid">
            <label>Runs <input type="number" value={raw.runs} onChange={(e) => updateField('runs', e.target.value)} /></label>
            <label>Fours <input type="number" value={raw.fours} onChange={(e) => updateField('fours', e.target.value)} /></label>
            <label>Sixes <input type="number" value={raw.sixes} onChange={(e) => updateField('sixes', e.target.value)} /></label>
            <label>Wickets <input type="number" value={raw.wickets} onChange={(e) => updateField('wickets', e.target.value)} /></label>
            <label>Maidens <input type="number" value={raw.maidenOvers} onChange={(e) => updateField('maidenOvers', e.target.value)} /></label>
            <label>Catches/Stumpings <input type="number" value={raw.catchesOrStumpings} onChange={(e) => updateField('catchesOrStumpings', e.target.value)} /></label>
            <label>Run Outs <input type="number" value={raw.runOuts} onChange={(e) => updateField('runOuts', e.target.value)} /></label>
          </div>
          <label>
            Audit Reason (required for corrections)
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Official scorecard update" />
          </label>
          <button type="submit">Publish / Update Stat</button>
        </form>
      </div>

      <div className="card">
        <h3>Recalculate Tournament Standings</h3>
        <label>
          Tournament ID
          <input value={tournamentId} onChange={(e) => setTournamentId(e.target.value)} />
        </label>
        <button type="button" onClick={triggerRecalculate}>Recalculate All Rooms</button>
      </div>

      {status && <p className="muted">{status}</p>}
    </div>
  );
}
