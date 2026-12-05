import fs from "fs";
import path from "path";
import { createSeedDatabase, type LocalDatabase } from "./seed-data";

const DATA_DIR = path.join(process.cwd(), ".local-data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads", "proofs");

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function getLocalDb(): LocalDatabase {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const seeded = createSeedDatabase();
    saveLocalDb(seeded);
    return seeded;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw) as LocalDatabase;
  } catch {
    const seeded = createSeedDatabase();
    saveLocalDb(seeded);
    return seeded;
  }
}

export function saveLocalDb(db: LocalDatabase): void {
  ensureDirs();
  const tempPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tempPath, DB_PATH);
}

export function resetLocalDb(): LocalDatabase {
  const seeded = createSeedDatabase();
  saveLocalDb(seeded);
  return seeded;
}

export function getLocalUploadsDir(): string {
  ensureDirs();
  return UPLOADS_DIR;
}
