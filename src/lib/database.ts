import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'database.sqlite');

let db: InstanceType<typeof Database>;

function getDb(): InstanceType<typeof Database> {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.exec(`
      CREATE TABLE IF NOT EXISTS files (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL UNIQUE,
        original_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size INTEGER NOT NULL,
        extracted_text TEXT,
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
  return db;
}

interface FileRecord {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size: number;
  extracted_text: string | null;
  uploaded_at: string;
}

function insertFile(
  originalName: string,
  filename: string,
  mimeType: string,
  size: number,
  extractedText: string | null
): FileRecord {
  const database = getDb();
  const stmt = database.prepare(`
    INSERT INTO files (filename, original_name, mime_type, size, extracted_text)
    VALUES (?, ?, ?, ?, ?)
  `);
  const info = stmt.run(filename, originalName, mimeType, size, extractedText);
  return getFileInfo(filename);
}

function getFileInfo(filename: string): FileRecord {
  const database = getDb();
  const stmt = database.prepare('SELECT * FROM files WHERE filename = ?');
  const row = stmt.get(filename) as FileRecord | undefined;
  if (!row) {
    throw new Error(`File not found: ${filename}`);
  }
  return row;
}

function listFiles(): FileRecord[] {
  const database = getDb();
  const stmt = database.prepare('SELECT * FROM files ORDER BY uploaded_at DESC');
  return stmt.all() as FileRecord[];
}

function updateExtractedText(filename: string, text: string): void {
  const database = getDb();
  const stmt = database.prepare('UPDATE files SET extracted_text = ? WHERE filename = ?');
  stmt.run(text, filename);
}

function deleteFile(filename: string): void {
  const database = getDb();
  const stmt = database.prepare('DELETE FROM files WHERE filename = ?');
  stmt.run(filename);
}

export { getDb, insertFile, getFileInfo, listFiles, updateExtractedText, deleteFile };
