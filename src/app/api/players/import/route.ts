import { NextResponse } from 'next/server';
import { ID, Query } from 'node-appwrite';
import { CATEGORY_ORDER } from '@shared/rules';
import { getAppwriteAdmin, writeAuditLog } from '@/lib/appwriteServer';

interface CsvRow {
  name: string;
  realTeam: string;
  role: string;
  category: string;
  externalId: string;
}

function parseCsv(csvText: string): CsvRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const header = lines[0].split(',').map((h) => h.trim());
  const idx = (col: string) => header.indexOf(col);
  const rows: CsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    rows.push({
      name: cols[idx('name')] ?? '',
      realTeam: cols[idx('realTeam')] ?? '',
      role: cols[idx('role')] ?? 'BAT',
      category: cols[idx('category')] ?? '',
      externalId: cols[idx('externalId')] ?? '',
    });
  }
  return rows;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { tournamentId: string; csv: string };
    if (!body.tournamentId || !body.csv) {
      return NextResponse.json(
        { ok: false, error: 'tournamentId and csv are required.' },
        { status: 400 },
      );
    }

    const rows = parseCsv(body.csv);
    const errors: string[] = [];
    const seenExternalIds = new Set<string>();

    rows.forEach((r, i) => {
      const rowNum = i + 2;
      if (!r.name || !r.realTeam || !r.externalId) {
        errors.push(`Row ${rowNum}: missing name, realTeam, or externalId.`);
      }
      if (!CATEGORY_ORDER.includes(r.category as (typeof CATEGORY_ORDER)[number])) {
        errors.push(`Row ${rowNum}: invalid category "${r.category}".`);
      }
      if (seenExternalIds.has(r.externalId)) {
        errors.push(`Row ${rowNum}: duplicate externalId "${r.externalId}" in CSV.`);
      }
      seenExternalIds.add(r.externalId);
    });

    if (errors.length > 0) {
      return NextResponse.json({ ok: false, errors }, { status: 400 });
    }

    const { databases, databaseId } = getAppwriteAdmin();
    const existing = await databases.listDocuments(databaseId, 'players', [
      Query.equal('tournamentId', body.tournamentId),
      Query.limit(500),
    ]);
    const existingExtIds = new Set(existing.documents.map((d) => String(d.externalId)));

    let created = 0;
    let skipped = 0;
    for (const r of rows) {
      if (existingExtIds.has(r.externalId)) {
        skipped++;
        continue;
      }
      await databases.createDocument(databaseId, 'players', ID.unique(), {
        tournamentId: body.tournamentId,
        name: r.name,
        realTeam: r.realTeam,
        role: r.role,
        category: r.category,
        externalId: r.externalId,
      });
      created++;
    }

    await writeAuditLog({
      actorId: 'admin',
      action: 'import_players_csv',
      targetId: body.tournamentId,
      reason: `Imported ${created} player(s), skipped ${skipped} existing`,
    });

    return NextResponse.json({ ok: true, created, skipped });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
