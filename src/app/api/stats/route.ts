import { NextResponse } from 'next/server';
import { ID, Query } from 'node-appwrite';
import { calculateFantasyPoints, type RawMatchStats } from '@shared/scoring';
import { getAppwriteAdmin, writeAuditLog } from '@/lib/appwriteServer';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      matchId: string;
      playerId: string;
      raw: RawMatchStats;
      reason?: string;
    };

    if (!body.matchId || !body.playerId || !body.raw) {
      return NextResponse.json(
        { ok: false, error: 'matchId, playerId, and raw stats are required.' },
        { status: 400 },
      );
    }

    const points = calculateFantasyPoints(body.raw);
    const { databases, databaseId } = getAppwriteAdmin();

    const existing = await databases.listDocuments(databaseId, 'stats', [
      Query.equal('matchId', body.matchId),
      Query.equal('playerId', body.playerId),
      Query.limit(1),
    ]);

    if (existing.documents.length > 0) {
      await databases.updateDocument(databaseId, 'stats', existing.documents[0].$id, {
        rawEvents: JSON.stringify(body.raw),
        points,
      });
      await writeAuditLog({
        actorId: 'admin',
        action: 'correct_match_stat',
        targetId: `${body.matchId}:${body.playerId}`,
        reason: body.reason?.trim() || 'Stat correction',
      });
    } else {
      await databases.createDocument(databaseId, 'stats', ID.unique(), {
        matchId: body.matchId,
        playerId: body.playerId,
        rawEvents: JSON.stringify(body.raw),
        points,
      });
      await writeAuditLog({
        actorId: 'admin',
        action: 'publish_match_stat',
        targetId: `${body.matchId}:${body.playerId}`,
        reason: body.reason?.trim() || 'Initial match stat entry',
      });
    }

    return NextResponse.json({ ok: true, points });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
