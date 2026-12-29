const PREFIX = "forme-v2-local:";
export function readLocal(userId, table) {
  try { return JSON.parse(localStorage.getItem(`${PREFIX}${userId}:${table}`) || "[]"); }
  catch { return []; }
}
export function writeLocal(userId, table, rows) {
  localStorage.setItem(`${PREFIX}${userId}:${table}`, JSON.stringify(rows));
}
export function clearLocalUser(userId) {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(`${PREFIX}${userId}:`)) localStorage.removeItem(key);
  }
}
export function queueKey(userId) { return `${PREFIX}${userId}:pending`; }
export function readQueue(userId) {
  try { return JSON.parse(localStorage.getItem(queueKey(userId)) || "[]"); } catch { return []; }
}
export function writeQueue(userId, q) { localStorage.setItem(queueKey(userId), JSON.stringify(q)); }
