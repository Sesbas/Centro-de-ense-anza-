import { Router } from 'express';
import { admin, authenticate } from '../middleware/auth.js';
import { handle } from '../services/http.js';
import * as alumnos from '../controllers/alumnos.js';

export const routerAlumnos = Router();
routerAlumnos.use(authenticate);
routerAlumnos.get('/', handle(alumnos.listar));
routerAlumnos.get('/:id', handle(alumnos.obtener));
routerAlumnos.post('/', admin, handle(alumnos.crear));
routerAlumnos.put('/:id', admin, handle(alumnos.editar));
routerAlumnos.delete('/:id', admin, handle(alumnos.eliminar));
