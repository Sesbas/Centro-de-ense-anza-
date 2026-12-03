import { db } from '../config/db.js';
import { fail } from '../services/http.js';

const limites = { dni: 20, nombre: 80, apellidos: 120, direccion: 160, poblacion: 80, codigo_postal: 12, telefono: 25 };
export function datosAlumno(body) {
  const datos = {};
  for (const [campo, limite] of Object.entries(limites)) {
    const valor = body[campo];
    if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > limite) throw fail(400, 'Campo inválido: ' + campo);
    datos[campo] = valor.trim();
  }
  const fecha = body.fecha_nacimiento;
  const dia = new Date(fecha + 'T00:00:00Z');
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha < '1000-01-01' || !Number.isFinite(+dia) || dia.toISOString().slice(0, 10) !== fecha || +dia > Date.now()) throw fail(400, 'Fecha de nacimiento inválida');
  return { ...datos, fecha_nacimiento: fecha };
}
export function alcance(user) {
  if (user.rol === 'admin') return { sql: '1=1', args: [] };
  if (user.rol === 'usuario') return { sql: 'a.id_usuario = ?', args: [user.id] };
  return { sql: `EXISTS (SELECT 1 FROM matriculas m JOIN asignaturas s USING (codigo_asignatura)
    JOIN profesores p ON p.id_profesor=s.id_profesor WHERE m.id_alumno=a.id_alumno AND p.id_usuario=?)`, args: [user.id] };
}
export async function leerAlumno(id, user) {
  const filtro = alcance(user);
  const [[row]] = await db.execute('SELECT a.* FROM alumnos a WHERE a.id_alumno=? AND ' + filtro.sql, [id, ...filtro.args]);
  if (!row) throw fail(404, 'Alumno no encontrado');
  return row;
}
