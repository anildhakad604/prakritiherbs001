import { appendFile, mkdir } from "fs/promises";
import path from "path";

/**
 * Minimal persistence: appends one JSON line per record to data/<name>.jsonl.
 * Replace with your database / CRM integration for production
 * (serverless hosts such as Vercel have a read-only filesystem).
 */
export async function appendRecord(name: string, record: Record<string, unknown>) {
  const row = { ...record, createdAt: new Date().toISOString() };
  try {
    const dir = path.join(process.cwd(), "data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, `${name}.jsonl`), JSON.stringify(row) + "\n", "utf8");
  } catch (err) {
    console.log(`[${name}]`, row, err instanceof Error ? `(not persisted: ${err.message})` : "");
  }
}
