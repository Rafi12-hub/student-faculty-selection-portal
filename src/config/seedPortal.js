/**
 * Auto-Seeder for Faculty Selection Portal (RGMCET CSE Department)
 * Guarantees that the deployment contains:
 * - 52 Authorized Faculty Members for CSE (FAC001 - FAC052)
 * - 808 CSE Students (431 Year 3 + 377 Year 2)
 * - CSE Subjects, Faculty-Subject Mappings, and Active Selection Rounds
 */

const bcrypt = require('bcryptjs');
const { seedCSEData } = require('../../scripts/seed_cse_data');

function runAutoSeed(databaseInstance) {
  const db = databaseInstance || require('./database').db;
  try {
    const now = new Date().toISOString();

    // 1. Check Administrator
    const adminUser = db.prepare("SELECT id, username FROM users WHERE role = 'ADMIN'").get();
    const adminHash = bcrypt.hashSync('deptaiml', 8);
    if (!adminUser) {
      db.prepare("INSERT INTO users (username, password_hash, role, created_at) VALUES ('cseaiml@rgmcet.edu.in', ?, 'ADMIN', ?)").run(adminHash, now);
      console.log('[AutoSeed] Administrator created: cseaiml@rgmcet.edu.in');
    } else {
      db.prepare("UPDATE users SET username = 'cseaiml@rgmcet.edu.in', password_hash = ? WHERE id = ?").run(adminHash, adminUser.id);
      console.log('[AutoSeed] Administrator credentials verified: cseaiml@rgmcet.edu.in');
    }

    // 2. Check if CSE data is seeded (and ensure no leftover AIML data)
    const hasAimlFaculty = db.prepare("SELECT id FROM faculty WHERE faculty_code LIKE 'FAC_AIML_%' LIMIT 1").get();
    const facCount = db.prepare("SELECT count(*) as count FROM faculty").get().count;
    const stuCount = db.prepare("SELECT count(*) as count FROM students").get().count;

    if (hasAimlFaculty || facCount < 52 || stuCount < 808) {
      console.log(`[AutoSeed] Seeding CSE Department data (Current - Faculty: ${facCount}, Students: ${stuCount})...`);
      seedCSEData(db);
    } else {
      console.log(`[AutoSeed] CSE Department data verified: ${facCount} faculty, ${stuCount} students.`);
    }

    console.log('[AutoSeed] CSE Portal Ready.');
  } catch (error) {
    console.error('[AutoSeed] Error during seeding:', error);
  }
}

module.exports = { runAutoSeed };
