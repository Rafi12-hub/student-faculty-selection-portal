/**
 * Enforces the 11 Authorized Faculty Members of CSE(AI&ML) Department
 */

const { db } = require('../src/config/database');
const { AIML_FACULTY } = require('./seed_aiml_data');

function enforceAIMLFaculty(d = db) {
  const now = new Date().toISOString();
  d.exec('PRAGMA foreign_keys = OFF;');

  const insertStmt = d.prepare(`
    INSERT INTO faculty (faculty_code, name, designation, qualification, specialization, email, phone, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, '', 'ACTIVE', ?, ?)
  `);

  const updateStmt = d.prepare(`
    UPDATE faculty 
    SET name = ?, designation = ?, qualification = ?, specialization = ?, email = ?, status = 'ACTIVE', updated_at = ?
    WHERE faculty_code = ?
  `);

  const keptIds = [];

  for (const f of AIML_FACULTY) {
    const existing = d.prepare('SELECT id FROM faculty WHERE faculty_code = ? OR name = ?').get(f.code, f.name);
    const email = `${f.code.toLowerCase()}@rgmcet.edu.in`;

    if (existing) {
      updateStmt.run(f.name, f.designation, f.qualification, f.specialization, email, now, f.code);
      keptIds.push(existing.id);
    } else {
      const res = insertStmt.run(f.code, f.name, f.designation, f.qualification, f.specialization, email, now, now);
      keptIds.push(res.lastInsertRowid);
    }
  }

  // Remove any faculty not in AIML faculty list
  const allCurrent = d.prepare('SELECT id FROM faculty').all();
  const removeIds = allCurrent.filter(item => !keptIds.includes(item.id)).map(item => item.id);

  if (removeIds.length > 0) {
    const ph = removeIds.map(() => '?').join(',');
    d.prepare(`DELETE FROM faculty_subject_mappings WHERE faculty_id IN (${ph})`).run(...removeIds);
    d.prepare(`DELETE FROM selections WHERE faculty_id IN (${ph})`).run(...removeIds);
    d.prepare(`DELETE FROM faculty WHERE id IN (${ph})`).run(...removeIds);
  }

  d.exec('PRAGMA foreign_keys = ON;');
  const finalCount = d.prepare('SELECT count(*) as count FROM faculty').get().count;
  console.log('[EnforceAIML] Successfully enforced exactly ' + finalCount + ' AIML faculty members.');
  return finalCount;
}

if (require.main === module) {
  enforceAIMLFaculty();
}

module.exports = {
  OFFICIAL_FACULTY_45: AIML_FACULTY,
  enforce45: enforceAIMLFaculty,
  enforceAIMLFaculty
};
