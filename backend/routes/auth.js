import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';
import { fail, handle, reply } from '../services/http.js';
import { authenticate, admin } from '../middleware/auth.js';
import { crearUsuario } from '../services/usuarios.js';

export const auth = Router();
auth.post('/auth/login', handle(async (req, res) => {
  const { usuario, password } = req.body;
  if (typeof usuario !== 'string' || typeof password !== 'string') throw fail(400, 'Indica usuario y contraseña');
  const [[account]] = await db.execute('SELECT id, usuario, password, rol, imagen FROM usuarios WHERE usuario = ?', [usuario.trim()]);
  if (!account || !await bcrypt.compare(password, account.password)) throw fail(401, 'Credenciales incorrectas');
  const { password: hash, ...perfil } = account;
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: String(account.id), algorithm: 'HS256', expiresIn: '8h' });
  reply(res, { token, perfil });
}));
auth.get('/auth/me', authenticate, (req, res) => reply(res, req.user));
auth.get('/usuarios', authenticate, admin, handle(async (req, res) => {
  const [rows] = await db.query('SELECT id, usuario, imagen, rol, creado_en FROM usuarios ORDER BY id');
  reply(res, rows);
}));
auth.post('/usuarios', authenticate, admin, handle(async (req, res) => reply(res, await crearUsuario(req.body), 'Usuario creado', 201)));
