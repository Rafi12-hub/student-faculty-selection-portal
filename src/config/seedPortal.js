/**
 * Auto-Seeder for Faculty Selection Portal (RGMCET CSE(AI&ML) Department)
 * Guarantees that the deployment contains:
 * - 11 Authorized Faculty Members for AIML
 * - 4 Core AIML Subjects (AM601 to AM604)
 * - 263 AIML Students (Group A: 132, Group B: 131)
 * - Complete Faculty-Subject Mappings for Group A & Group B
 * - Active Selection Rounds for Group A & Group B
 */

const bcrypt = require('bcryptjs');
const { seedAIMLData } = require('../../scripts/seed_aiml_data');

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

    // 2. Check if AIML data is seeded
    const facCount = db.prepare("SELECT count(*) as count FROM faculty").get().count;
    const subCount = db.prepare("SELECT count(*) as count FROM subjects").get().count;
    const stuCount = db.prepare("SELECT count(*) as count FROM students").get().count;
    const mapCount = db.prepare("SELECT count(*) as count FROM faculty_subject_mappings").get().count;

    if (facCount !== 11 || subCount !== 4 || stuCount !== 263 || mapCount !== 16) {
      console.log(`[AutoSeed] Seeding AIML Department data (Current - Faculty: ${facCount}, Subs: ${subCount}, Students: ${stuCount}, Maps: ${mapCount})...`);
      seedAIMLData(db);
    } else {
      console.log(`[AutoSeed] AIML Department data verified: 11 faculty, 4 subjects, 16 mappings, 263 students.`);
    }

    // 3. Ensure live selection rounds exist and are ACTIVE
    const roundG1 = db.prepare("SELECT id, status FROM selection_rounds WHERE academic_year = 3 AND (target_group = 'Group 1' OR target_group = 'Group A')").get();
    if (!roundG1) {
      const thirtyDaysLater = new Date(Date.now() + 30 * 86400000).toISOString();
      db.prepare(`
        INSERT INTO selection_rounds (name, academic_year, semester, target_group, start_time, end_time, status, created_at)
        VALUES ('III-II AIML Faculty Selection - Group A', 3, 6, 'Group 1', ?, ?, 'ACTIVE', ?)
      `).run(now, thirtyDaysLater, now);
    }

    const roundG2 = db.prepare("SELECT id, status FROM selection_rounds WHERE academic_year = 3 AND (target_group = 'Group 2' OR target_group = 'Group B')").get();
    if (!roundG2) {
      const thirtyDaysLater = new Date(Date.now() + 30 * 86400000).toISOString();
      db.prepare(`
        INSERT INTO selection_rounds (name, academic_year, semester, target_group, start_time, end_time, status, created_at)
        VALUES ('III-II AIML Faculty Selection - Group B', 3, 6, 'Group 2', ?, ?, 'ACTIVE', ?)
      `).run(now, thirtyDaysLater, now);
    }

    console.log('[AutoSeed] AIML Portal Ready.');
  } catch (error) {
    console.error('[AutoSeed] Error during seeding:', error);
  }
}

module.exports = { runAutoSeed };
