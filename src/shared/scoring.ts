import { DEFAULT_T20_SCORING, type ScoringTable } from './rules';

export interface RawMatchStats {
  runs: number;
  fours: number;
  sixes: number;
  wickets: number;
  maidenOvers: number;
  catchesOrStumpings: number;
  runOuts: number;
}

export function calculateFantasyPoints(
  raw: RawMatchStats,
  table: ScoringTable = DEFAULT_T20_SCORING,
): number {
  return (
    raw.runs * table.run +
    raw.fours * table.fourBonus +
    raw.sixes * table.sixBonus +
    raw.wickets * table.wicket +
    raw.maidenOvers * table.maidenOver +
    raw.catchesOrStumpings * table.catchOrStumping +
    raw.runOuts * table.runOut
  );
}

export interface StandingTieBreakInput {
  memberId: string;
  totalPoints: number;
  highestSinglePlayerTotal: number;
  remainingWallet: number;
}

export interface RankedStanding extends StandingTieBreakInput {
  rank: number;
}

/**
 * Ranks standings by:
 * 1. Total points (descending)
 * 2. Highest single-player total (descending)
 * 3. Remaining wallet (descending)
 * 4. Shared rank if all three tie
 */
export function rankStandings(entries: StandingTieBreakInput[]): RankedStanding[] {
  const sorted = [...entries].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.highestSinglePlayerTotal !== a.highestSinglePlayerTotal) {
      return b.highestSinglePlayerTotal - a.highestSinglePlayerTotal;
    }
    return b.remainingWallet - a.remainingWallet;
  });

  const ranked: RankedStanding[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const curr = sorted[i];
    const prev = i > 0 ? sorted[i - 1] : null;
    const isExactTie =
      prev !== null &&
      prev.totalPoints === curr.totalPoints &&
      prev.highestSinglePlayerTotal === curr.highestSinglePlayerTotal &&
      prev.remainingWallet === curr.remainingWallet;

    ranked.push({
      ...curr,
      rank: isExactTie ? ranked[i - 1].rank : i + 1,
    });
  }
  return ranked;
}
