import express from 'express';
import cors from 'cors';
import { db } from './config/db.js';
import { auth } from './routes/auth.js';
import { routerAlumnos } from './routes/alumnos.js';
import { fail, handle, reply } from './services/http.js';

const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', handle(async (req, res) => {
  await db.query('SELECT 1');
  reply(res, { database: 'ok' });
}));
app.use('/api', auth);
app.use('/api/alumnos', routerAlumnos);
app.use((req, res, next) => next(fail(404, 'Ruta no encontrada')));
app.use((error, req, res, next) => {
  let status = error.status || 500;
  let message = status === 500 ? 'Error interno del servidor' : error.message;
  if (error.code === 'ER_DUP_ENTRY') { status = 409; message = 'El registro ya existe'; }
  if (error.code === 'ER_ROW_IS_REFERENCED_2') { status = 409; message = 'El registro tiene datos relacionados'; }
  res.status(status).json({ success: false, data: null, message });
});
await db.query('SELECT 1');
app.listen(Number(process.env.PORT || 3001), '127.0.0.1', () => console.log('API iniciada en el puerto ' + (process.env.PORT || 3001)));
