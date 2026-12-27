import { NextResponse } from 'next/server';
import { ID, Query } from 'node-appwrite';
import { CATEGORY_ORDER } from '@shared/rules';
import { getAppwriteAdmin, writeAuditLog } from '@/lib/appwriteServer';

export async function GET() {
  try {
    const { databases, databaseId } = getAppwriteAdmin();
    const res = await databases.listDocuments(databaseId, 'tournaments', [Query.limit(50)]);
    return NextResponse.json({ ok: true, tournaments: res.documents });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name: string;
      format?: string;
      categories?: Array<{ code: string; basePrice: number; increment: number }>;
    };
    if (!body.name?.trim()) {
      return NextResponse.json({ ok: false, error: 'Tournament name is required.' }, { status: 400 });
    }

    const { databases, databaseId } = getAppwriteAdmin();
    const tournament = await databases.createDocument(databaseId, 'tournaments', ID.unique(), {
      name: body.name.trim(),
      format: body.format ?? 'T20',
      status: 'draft',
    });

    const defaultCats = body.categories ?? [
      { code: 'S', basePrice: 20, increment: 5 },
      { code: 'A', basePrice: 15, increment: 3 },
      { code: 'B', basePrice: 10, increment: 2 },
      { code: 'C', basePrice: 8, increment: 2 },
      { code: 'D', basePrice: 5, increment: 1 },
      { code: 'E', basePrice: 3, increment: 1 },
      { code: 'F', basePrice: 2, increment: 1 },
    ];

    for (const cat of defaultCats) {
      const order = CATEGORY_ORDER.indexOf(cat.code as (typeof CATEGORY_ORDER)[number]) + 1;
      await databases.createDocument(databaseId, 'categories', ID.unique(), {
        tournamentId: tournament.$id,
        code: cat.code,
        order: order > 0 ? order : 99,
        basePrice: cat.basePrice,
        increment: cat.increment,
      });
    }

    await writeAuditLog({
      actorId: 'admin',
      action: 'create_tournament',
      targetId: tournament.$id,
      reason: `Created tournament "${body.name.trim()}"`,
    });

    return NextResponse.json({ ok: true, tournament });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
