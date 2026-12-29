import { supabase } from "./supabase";
import { readLocal, writeLocal, readQueue, writeQueue } from "./localStore";

const TABLES = ["workouts", "body_metrics", "goals", "nutrition_logs", "water_logs"];
const nowId = () => crypto.randomUUID();

export async function loadTable(userId, table) {
  const local = readLocal(userId, table);
  if (!supabase || !navigator.onLine) return local;
  const { data, error } = await supabase.from(table).select("*").order("created_at", { ascending: false });
  if (error) throw error;
  writeLocal(userId, table, data || []);
  return data || [];
}

export async function saveRecord(userId, table, values) {
  const row = { id: values.id || nowId(), user_id: userId, ...values, updated_at: new Date().toISOString() };
  const current = readLocal(userId, table);
  writeLocal(userId, table, [row, ...current.filter(x => x.id !== row.id)]);
  const q = readQueue(userId);
  writeQueue(userId, [...q, { op: "upsert", table, row }]);
  if (navigator.onLine && supabase) await syncPending(userId);
  return row;
}

export async function deleteRecord(userId, table, id) {
  writeLocal(userId, table, readLocal(userId, table).filter(x => x.id !== id));
  const q = readQueue(userId);
  writeQueue(userId, [...q, { op: "delete", table, id }]);
  if (navigator.onLine && supabase) await syncPending(userId);
}

export async function syncPending(userId) {
  if (!supabase || !navigator.onLine) return;
  let queue = readQueue(userId);
  const remaining = [];
  for (const job of queue) {
    try {
      if (job.op === "upsert") {
        const { error } = await supabase.from(job.table).upsert(job.row, { onConflict: "id" });
        if (error) throw error;
      } else {
        const { error } = await supabase.from(job.table).delete().eq("id", job.id);
        if (error) throw error;
      }
    } catch (e) {
      remaining.push(job);
    }
  }
  writeQueue(userId, remaining);
}

export async function refreshAll(userId) {
  if (!supabase || !navigator.onLine) return;
  await syncPending(userId);
  const results = await Promise.all(TABLES.map(t => loadTable(userId, t)));
  return Object.fromEntries(TABLES.map((t, i) => [t, results[i]]));
}
