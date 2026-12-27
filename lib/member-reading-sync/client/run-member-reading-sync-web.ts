"use client";

import {
  MEMBER_READING_SYNC_META_KEY,
  MEMBER_READING_SYNC_SCHEMA_VERSION,
  type MemberReadingSyncMeta,
  type MemberReadingSyncPushV1,
} from "@/lib/member-reading-sync/schema";
import {
  mergeMemberReadingSyncDocuments,
  mergeMemberReadingSyncPush,
} from "@/lib/member-reading-sync/merge";
import {
  applyMemberReadingSyncBlobsWeb,
  exportLocalReadingBlobsWeb,
} from "@/lib/member-reading-sync/client/reading-sync-local-web";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseAuthConfigured } from "@/lib/supabase/config";

const TABLE = "member_reading_sync_documents";

export type MemberReadingSyncOutcome = "ok" | "offline" | "skipped" | "unauthorized";

type SyncRow = {
  user_id: string;
  schema_version: number;
  revision: string;
  updated_at: string;
  blobs: MemberReadingSyncPushV1["blobs"];
};

let syncInFlight: Promise<MemberReadingSyncOutcome> | null = null;
let lastSyncStartedAt = 0;
const MIN_SYNC_INTERVAL_MS = 30_000;

export async function readMemberReadingSyncMetaWeb(): Promise<MemberReadingSyncMeta> {
  try {
    const raw = localStorage.getItem(MEMBER_READING_SYNC_META_KEY);
    if (!raw) return { revision: null, lastSyncedAt: null };
    const parsed = JSON.parse(raw) as Partial<MemberReadingSyncMeta>;
    return {
      revision: typeof parsed.revision === "string" ? parsed.revision : null,
      lastSyncedAt: typeof parsed.lastSyncedAt === "string" ? parsed.lastSyncedAt : null,
    };
  } catch {
    return { revision: null, lastSyncedAt: null };
  }
}

async function writeMemberReadingSyncMetaWeb(meta: MemberReadingSyncMeta): Promise<void> {
  localStorage.setItem(MEMBER_READING_SYNC_META_KEY, JSON.stringify(meta));
}

async function resolveAuthed() {
  if (!isSupabaseAuthConfigured()) return null;
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.id) return null;
  return { supabase, userId: data.user.id };
}

async function readRemote(
  supabase: NonNullable<ReturnType<typeof createSupabaseBrowserClient>>,
  userId: string,
) {
  const { data, error } = await supabase
    .from(TABLE)
    .select("user_id, schema_version, revision, updated_at, blobs")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as SyncRow;
  return {
    schemaVersion: 1 as const,
    userId: row.user_id,
    revision: row.revision,
    updatedAt: row.updated_at,
    blobs: row.blobs ?? {},
  };
}

async function upsertRemote(
  supabase: NonNullable<ReturnType<typeof createSupabaseBrowserClient>>,
  doc: ReturnType<typeof mergeMemberReadingSyncDocuments>,
) {
  const { error } = await supabase.from(TABLE).upsert(
    {
      user_id: doc.userId,
      schema_version: MEMBER_READING_SYNC_SCHEMA_VERSION,
      revision: doc.revision,
      updated_at: doc.updatedAt,
      blobs: doc.blobs,
    },
    { onConflict: "user_id" },
  );
  return !error;
}

async function mergeAndApplyWeb(
  remoteBlobs: MemberReadingSyncPushV1["blobs"] | undefined,
  localPush: MemberReadingSyncPushV1,
): Promise<MemberReadingSyncPushV1["blobs"]> {
  const merged = mergeMemberReadingSyncPush(remoteBlobs, localPush);
  await applyMemberReadingSyncBlobsWeb(merged);
  return merged;
}

export async function runMemberReadingSyncWeb(): Promise<MemberReadingSyncOutcome> {
  if (typeof window === "undefined" || !navigator.onLine) return "offline";

  const auth = await resolveAuthed();
  if (!auth) return "unauthorized";

  const localPush = await exportLocalReadingBlobsWeb();
  const existing = await readRemote(auth.supabase, auth.userId);
  const pushedDoc = mergeMemberReadingSyncDocuments(auth.userId, existing, localPush);
  const pushedOk = await upsertRemote(auth.supabase, pushedDoc);
  if (pushedOk) {
    await applyMemberReadingSyncBlobsWeb(pushedDoc.blobs);
    await writeMemberReadingSyncMetaWeb({
      revision: pushedDoc.revision,
      lastSyncedAt: new Date().toISOString(),
    });
    return "ok";
  }

  // upsert 失败时仍尝试拉远端合并到本机
  const pulled = existing ?? (await readRemote(auth.supabase, auth.userId));
  if (!pulled) return "skipped";
  const merged = await mergeAndApplyWeb(pulled.blobs, localPush);
  const confirmDoc = mergeMemberReadingSyncDocuments(auth.userId, pulled, {
    schemaVersion: 1,
    blobs: merged,
  });
  const confirmed = await upsertRemote(auth.supabase, confirmDoc);
  await writeMemberReadingSyncMetaWeb({
    revision: confirmed ? confirmDoc.revision : pulled.revision,
    lastSyncedAt: new Date().toISOString(),
  });
  return "ok";
}

export function scheduleMemberReadingSyncWeb(): void {
  const now = Date.now();
  if (syncInFlight || now - lastSyncStartedAt < MIN_SYNC_INTERVAL_MS) return;
  lastSyncStartedAt = now;
  syncInFlight = runMemberReadingSyncWeb()
    .catch(() => "skipped" as const)
    .finally(() => {
      syncInFlight = null;
    });
}

export function syncMemberReadingAfterLoginWeb(): void {
  scheduleMemberReadingSyncWeb();
}
