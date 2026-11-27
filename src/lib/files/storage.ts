import { mkdir, writeFile } from 'fs/promises';
import os from 'os';
import path from 'path';
import crypto from 'crypto';

export async function saveUploadedFile(
  buffer: Buffer,
  originalName: string
): Promise<string> {
  const driver = process.env.STORAGE_DRIVER || 'local';
  if (driver === 's3') {
    // TODO: реализовать загрузку в S3-совместимое хранилище в production
    throw new Error('S3 хранилище ещё не настроено');
  }

  const baseDir = process.env.VERCEL
    ? path.join(os.tmpdir(), 'text-by-human-uploads')
    : path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads');

  await mkdir(baseDir, { recursive: true });

  const ext = path.extname(originalName).toLowerCase() || '.bin';
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(baseDir, safeName);

  await writeFile(fullPath, buffer);
  return `/uploads/${safeName}`;
}
