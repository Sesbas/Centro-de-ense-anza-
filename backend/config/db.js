import 'dotenv/config';
import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';

for (const key of ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET']) {
  if (!process.env[key]) throw new Error('Falta configurar ' + key);
}
if (Buffer.byteLength(process.env.JWT_SECRET) < 32) throw new Error('JWT_SECRET necesita al menos 32 bytes');
export const db = mysql.createPool({
  serverPublicKey: process.env.DB_PUBLIC_KEY_FILE ? readFileSync(process.env.DB_PUBLIC_KEY_FILE, 'utf8') : undefined,
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  dateStrings: true, connectionLimit: 8
});
