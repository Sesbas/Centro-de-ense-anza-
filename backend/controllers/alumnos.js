import { db } from '../config/db.js';
import { alcance, datosAlumno, leerAlumno } from '../models/alumnos.js';
import { fail, integer, reply } from '../services/http.js';

export async function listar(req, res) {
  const page = integer(req.query.page ?? 1, 'page');
  const limit = integer(req.query.limit ?? 20, 'limit');
  const offset = (page - 1) * limit;
  if (limit > 100 || !Number.isSafeInteger(offset)) throw fail(400, 'Paginación fuera de rango');
  const { q = '', poblacion = '' } = req.query;
  if (typeof q !== 'string' || typeof poblacion !== 'string') throw fail(400, 'Filtro inválido');
  const { sql, args } = alcance(req.user);
  const where = ' FROM alumnos a WHERE ' + sql + " AND CONCAT_WS(' ', a.dni,a.nombre,a.apellidos) LIKE ? AND (? = '' OR a.poblacion = ?)";
  const parametros = [...args, '%' + q + '%', poblacion, poblacion];
  const [[{ total }]] = await db.execute('SELECT COUNT(*) AS total' + where, parametros);
  const [items] = await db.query('SELECT a.*' + where + ' ORDER BY a.id_alumno LIMIT ? OFFSET ?', [...parametros, limit, offset]);
  reply(res, { items, total, page, limit });
}
export async function obtener(req, res) {
  reply(res, await leerAlumno(integer(req.params.id, 'id'), req.user));
}
export async function crear(req, res) {
  const datos = datosAlumno(req.body);
  const [r] = await db.query('INSERT INTO alumnos SET ?', [datos]);
  reply(res, { id_alumno: r.insertId, ...datos }, 'Alumno creado', 201);
}
export async function editar(req, res) {
  const id = integer(req.params.id, 'id');
  const datos = datosAlumno(req.body);
  const [r] = await db.query('UPDATE alumnos SET ? WHERE id_alumno=?', [datos, id]);
  if (!r.affectedRows) throw fail(404, 'Alumno no encontrado');
  reply(res, { id_alumno: id, ...datos }, 'Alumno actualizado');
}
export async function eliminar(req, res) {
  const [r] = await db.execute('DELETE FROM alumnos WHERE id_alumno=?', [integer(req.params.id, 'id')]);
  if (!r.affectedRows) throw fail(404, 'Alumno no encontrado');
  reply(res, null, 'Alumno eliminado');
}
