export const CATEGORY_ORDER = ['S', 'A', 'B', 'C', 'D', 'E', 'F'] as const;
export type CategoryCode = (typeof CATEGORY_ORDER)[number];

export type RoomStatus =
  | 'waiting'
  | 'live'
  | 'paused'
  | 'completed'
  | 'season_over'
  | 'archived';

export type LotStatus = 'pending' | 'open' | 'sold' | 'unsold';

export type PlayerRole = 'BAT' | 'BOWL' | 'AR' | 'WK';

export interface CategoryRule {
  code: CategoryCode;
  order: number;
  basePrice: number;
  increment: number;
}

export interface ScoringTable {
  run: number;
  fourBonus: number;
  sixBonus: number;
  wicket: number;
  maidenOver: number;
  catchOrStumping: number;
  runOut: number;
}

export const DEFAULT_T20_SCORING: ScoringTable = {
  run: 1,
  fourBonus: 1,
  sixBonus: 2,
  wicket: 25,
  maidenOver: 12,
  catchOrStumping: 8,
  runOut: 6,
};

export interface AuctionRulesConfig {
  minMembers: number;
  lotTimerSeconds: number;
  lowestBasePrice: number;
  scoring: ScoringTable;
  categories: CategoryRule[];
}

export const DEFAULT_LOT_TIMER_SECONDS = 10;
export const DEFAULT_MIN_MEMBERS = 2;

export function calculateMaxBid(
  balance: number,
  emptySlots: number,
  lowestBasePrice: number,
): number {
  if (emptySlots <= 0) return 0;
  return Math.max(0, balance - (emptySlots - 1) * lowestBasePrice);
}

export function validateRoomStart(params: {
  memberCount: number;
  minMembers?: number;
  eligiblePlayersCount: number;
  squadSize: number;
  wallet: number;
  lowestBasePrice: number;
}): { ok: true } | { ok: false; reason: string } {
  const minMembers = params.minMembers ?? DEFAULT_MIN_MEMBERS;
  if (params.memberCount < minMembers) {
    return {
      ok: false,
      reason: `At least ${minMembers} members are required to start the auction.`,
    };
  }
  const requiredPlayers = params.memberCount * params.squadSize;
  if (params.eligiblePlayersCount < requiredPlayers) {
    return {
      ok: false,
      reason: `Need at least ${requiredPlayers} eligible players, but only ${params.eligiblePlayersCount} available.`,
    };
  }
  const minWallet = params.squadSize * params.lowestBasePrice;
  if (params.wallet < minWallet) {
    return {
      ok: false,
      reason: `Wallet (${params.wallet}) must be at least squadSize × lowestBasePrice (${minWallet}).`,
    };
  }
  return { ok: true };
}
