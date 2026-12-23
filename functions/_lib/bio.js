// Attendance machines (biometric fingerprint / face terminals: eSSL, ZKTeco, Anviz and others that speak the ADMS / iClock push protocol).
// The machine pushes each punch to kdnfitness.com/iclock/cdata; the gym links the machine to its gym code by serial number.
let ready = false;
export async function bioSchema(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS bio_dev ( sn TEXT PRIMARY KEY, code TEXT NOT NULL, name TEXT, added_at INTEGER, seen_at INTEGER, ip TEXT )'),
    db.prepare('CREATE TABLE IF NOT EXISTS bio_punch ( id INTEGER PRIMARY KEY AUTOINCREMENT, sn TEXT NOT NULL, pin TEXT NOT NULL, ts TEXT NOT NULL, at INTEGER NOT NULL, UNIQUE(sn,pin,ts) )'),
    db.prepare('CREATE INDEX IF NOT EXISTS bio_punch_sn ON bio_punch (sn, id)'),
  ]);
  ready = true;
}
export const SN = /^[A-Za-z0-9_-]{4,40}$/;
