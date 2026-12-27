import { NextResponse } from 'next/server';
import { ExecutionMethod } from 'node-appwrite';
import { getAppwriteAdmin, writeAuditLog } from '@/lib/appwriteServer';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { tournamentId: string; reason?: string };
    if (!body.tournamentId) {
      return NextResponse.json({ ok: false, error: 'tournamentId is required.' }, { status: 400 });
    }

    const functionId = process.env.APPWRITE_SCORING_FUNCTION_ID ?? 'scoring';
    const { functions } = getAppwriteAdmin();

    const execution = await functions.createExecution(
      functionId,
      JSON.stringify({ tournamentId: body.tournamentId }),
      false,
      '/',
      ExecutionMethod.POST,
    );

    await writeAuditLog({
      actorId: 'admin',
      action: 'recalculate_standings',
      targetId: body.tournamentId,
      reason: body.reason?.trim() || 'Manual standings recalculation',
    });

    return NextResponse.json({ ok: true, executionId: execution.$id, status: execution.status });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
