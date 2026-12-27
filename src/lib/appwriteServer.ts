import { Client, Databases, Functions, ID } from 'node-appwrite';

export function getAppwriteAdmin() {
  const endpoint = process.env.APPWRITE_ENDPOINT ?? 'https://cloud.appwrite.io/v1';
  const projectId = process.env.APPWRITE_PROJECT_ID ?? '';
  const apiKey = process.env.APPWRITE_API_KEY ?? '';
  const databaseId = process.env.APPWRITE_DATABASE_ID ?? 'auction_db';

  const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
  return {
    databases: new Databases(client),
    functions: new Functions(client),
    databaseId,
  };
}

export async function writeAuditLog(params: {
  actorId: string;
  action: string;
  targetId: string;
  reason: string;
}): Promise<void> {
  const { databases, databaseId } = getAppwriteAdmin();
  await databases.createDocument(databaseId, 'audit_log', ID.unique(), {
    actorId: params.actorId,
    action: params.action,
    targetId: params.targetId,
    reason: params.reason,
    createdAt: new Date().toISOString(),
  });
}
