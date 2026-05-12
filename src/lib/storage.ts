import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function getUploadPath(filename: string): string {
  return path.join(UPLOAD_DIR, filename);
}

function saveFile(filename: string, buffer: Buffer): void {
  ensureUploadDir();
  fs.writeFileSync(getUploadPath(filename), buffer);
}

function readFile(filename: string): Buffer {
  return fs.readFileSync(getUploadPath(filename));
}

function deleteFileFromDisk(filename: string): void {
  const filePath = getUploadPath(filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

function generateFilename(originalName: string): string {
  const ext = path.extname(originalName);
  const hash = crypto.randomBytes(8).toString('hex');
  return `${hash}${ext}`;
}

export { ensureUploadDir, getUploadPath, saveFile, readFile, deleteFileFromDisk, generateFilename };
