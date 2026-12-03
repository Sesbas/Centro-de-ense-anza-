import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';
import { fail, handle } from '../services/http.js';

export const authenticate = handle(async (req, res, next) => {
  const token = /^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1];
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw fail(401, 'Se requiere una sesión válida');
  }
  const [[account]] = await db.execute('SELECT id, usuario, imagen, rol FROM usuarios WHERE id = ?', [claims.sub]);
  if (!account) throw fail(401, 'Sesión inválida');
  req.user = account;
  next();
});
export function admin(req, res, next) {
  next(req.user.rol === 'admin' ? undefined : fail(403, 'Se requiere rol administrador'));
}
