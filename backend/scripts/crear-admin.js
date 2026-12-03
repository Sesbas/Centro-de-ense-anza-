import { randomBytes } from 'node:crypto';
import { crearUsuario } from '../services/usuarios.js';
import { db } from '../config/db.js';

try {
  const usuario = process.argv[2];
  if (!usuario) throw new Error('Indica un nombre: npm run crear-admin -- nombre');
  const password = randomBytes(18).toString('base64url');
  await crearUsuario({ usuario, password, rol: 'admin' });
  console.log('Contraseña inicial (guárdala en privado):', password);
} catch (error) {
  console.error(error.code === 'ER_DUP_ENTRY' ? 'El usuario ya existe' : error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
