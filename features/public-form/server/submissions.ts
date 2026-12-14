import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PublicOrderPayload, PublicSubmission } from "@/shared/types";

/**
 * Penyimpanan pengajuan form publik untuk tahap dev.
 * Data ditulis ke `.data/submissions.json` agar tetap ada saat server restart.
 * Catatan: filesystem Vercel read-only, jadi ini hanya untuk pengembangan lokal.
 */
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "submissions.json");

type StoreShape = { submissions: PublicSubmission[] };

let queue: Promise<unknown> = Promise.resolve();

/** Serialisasi baca-ubah-tulis agar dua request tidak saling menimpa. */
function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function isSubmission(value: unknown): value is PublicSubmission {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<PublicSubmission>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.reference === "string" &&
    typeof candidate.submittedAt === "string" &&
    (candidate.status === "pending" || candidate.status === "imported") &&
    Boolean(candidate.payload) &&
    typeof candidate.payload === "object"
  );
}

async function readStore(): Promise<StoreShape> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { submissions: [] };
    const list = (parsed as { submissions?: unknown }).submissions;
    if (!Array.isArray(list)) return { submissions: [] };
    return { submissions: list.filter(isSubmission) };
  } catch {
    return { submissions: [] };
  }
}

async function writeStore(store: StoreShape): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
}

export function createSubmission(
  payload: PublicOrderPayload,
): Promise<PublicSubmission> {
  return withLock(async () => {
    const store = await readStore();
    const submission: PublicSubmission = {
      id: `sub_${randomUUID()}`,
      reference: `REQ-${randomUUID().slice(0, 6).toUpperCase()}`,
      submittedAt: new Date().toISOString(),
      status: "pending",
      payload,
    };

    store.submissions.push(submission);
    await writeStore(store);
    return submission;
  });
}

export function listPendingSubmissions(): Promise<PublicSubmission[]> {
  return withLock(async () => {
    const store = await readStore();
    return store.submissions.filter(
      (submission) => submission.status === "pending",
    );
  });
}

export function acknowledgeSubmissions(ids: string[]): Promise<number> {
  return withLock(async () => {
    const store = await readStore();
    const wanted = new Set(ids);
    let updated = 0;

    store.submissions = store.submissions.map((submission) => {
      if (submission.status === "pending" && wanted.has(submission.id)) {
        updated += 1;
        return { ...submission, status: "imported" as const };
      }
      return submission;
    });

    if (updated > 0) {
      await writeStore(store);
    }

    return updated;
  });
}
