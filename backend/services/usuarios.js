import bcrypt from 'bcrypt';
import { db } from '../config/db.js';
import { fail } from './http.js';

export async function crearUsuario({ usuario, password, rol = 'usuario' }) {
  if (typeof usuario !== 'string' || !usuario.trim() || usuario.trim().length > 50) throw fail(400, 'Nombre de usuario inválido');
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) throw fail(400, 'La clave debe tener al menos 8 caracteres y hasta 72 bytes');
  if (!['usuario', 'moderador', 'admin'].includes(rol)) throw fail(400, 'Rol inválido');
  const hash = await bcrypt.hash(password, 12);
  const [result] = await db.execute('INSERT INTO usuarios (usuario, password, rol) VALUES (?, ?, ?)', [usuario.trim(), hash, rol]);
  return { id: result.insertId, usuario: usuario.trim(), rol };
}
