export function fail(status, message) {
  return Object.assign(new Error(message), { status });
}
export function handle(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
export function reply(res, data, message = 'OK', status = 200) {
  res.status(status).json({ success: true, data, message });
}
export function integer(value, name) {
  if (!/^[1-9]\d*$/.test(String(value)) || !Number.isSafeInteger(Number(value))) {
    throw fail(400, name + ' debe ser un entero positivo');
  }
  return Number(value);
}
