const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dataDir = process.env.DATA_DIR || path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'fssp.db');
const db = new DatabaseSync(dbPath);

// Enable WAL mode, foreign keys, and busy timeout for high-concurrency FCFS
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA busy_timeout = 5000;');
db.exec('PRAGMA synchronous = NORMAL;');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('ADMIN', 'STUDENT', 'FACULTY')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reg_no TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      academic_year INTEGER NOT NULL CHECK(academic_year BETWEEN 1 AND 4),
      semester INTEGER NOT NULL CHECK(semester BETWEEN 1 AND 8),
      section TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      status TEXT DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'INACTIVE')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS faculty (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      faculty_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      qualification TEXT NOT NULL,
      specialization TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      profile_image TEXT,
      description TEXT,
      status TEXT DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'INACTIVE')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      academic_year INTEGER NOT NULL CHECK(academic_year BETWEEN 1 AND 4),
      semester INTEGER NOT NULL CHECK(semester BETWEEN 1 AND 8),
      department TEXT DEFAULT 'Computer Science & Engineering',
      credits INTEGER DEFAULT 3,
      status TEXT DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'INACTIVE')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS selection_rounds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      academic_year INTEGER NOT NULL CHECK(academic_year BETWEEN 1 AND 4),
      semester INTEGER NOT NULL CHECK(semester BETWEEN 1 AND 8),
      target_group TEXT DEFAULT 'ALL',
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      status TEXT DEFAULT 'ACTIVE' CHECK(status IN ('DRAFT', 'ACTIVE', 'PAUSED', 'CLOSED')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS faculty_subject_mappings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      faculty_id INTEGER NOT NULL REFERENCES faculty(id) ON DELETE RESTRICT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
      academic_year INTEGER NOT NULL CHECK(academic_year BETWEEN 1 AND 4),
      semester INTEGER NOT NULL CHECK(semester BETWEEN 1 AND 8),
      capacity INTEGER NOT NULL CHECK(capacity >= 0),
      target_group TEXT DEFAULT 'ALL',
      status TEXT DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'INACTIVE')),
      created_at TEXT NOT NULL,
      UNIQUE(faculty_id, subject_id, academic_year, semester, target_group)
    );

    CREATE TABLE IF NOT EXISTS selections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
      faculty_id INTEGER NOT NULL REFERENCES faculty(id) ON DELETE RESTRICT,
      mapping_id INTEGER NOT NULL REFERENCES faculty_subject_mappings(id) ON DELETE RESTRICT,
      selection_round_id INTEGER REFERENCES selection_rounds(id) ON DELETE SET NULL,
      status TEXT DEFAULT 'CONFIRMED' CHECK(status IN ('CONFIRMED', 'CANCELLED')),
      reserved_at TEXT NOT NULL,
      cancelled_at TEXT,
      cancelled_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      cancellation_reason TEXT
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_id INTEGER,
      details TEXT,
      ip_address TEXT,
      timestamp TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_selections_mapping_status ON selections(mapping_id, status);
    CREATE INDEX IF NOT EXISTS idx_selections_student ON selections(student_id, status);
    CREATE INDEX IF NOT EXISTS idx_mappings_subject_sem ON faculty_subject_mappings(subject_id, academic_year, semester, status);
    CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp DESC);

    -- Open Elective Selection Tables for 3rd Year Students
    CREATE TABLE IF NOT EXISTS open_electives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      academic_year INTEGER DEFAULT 3 CHECK(academic_year BETWEEN 1 AND 4),
      semester INTEGER DEFAULT 6,
      branch TEXT DEFAULT 'CSE',
      is_active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS open_elective_subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      elective_id INTEGER NOT NULL REFERENCES open_electives(id) ON DELETE CASCADE,
      subject_code TEXT,
      subject_name TEXT NOT NULL,
      description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS open_elective_faculty_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES open_elective_subjects(id) ON DELETE CASCADE,
      faculty_id INTEGER NOT NULL REFERENCES faculty(id) ON DELETE RESTRICT,
      max_capacity INTEGER NOT NULL DEFAULT 65 CHECK(max_capacity >= 0),
      is_active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL,
      UNIQUE(subject_id, faculty_id)
    );

    CREATE TABLE IF NOT EXISTS open_elective_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
      elective_id INTEGER NOT NULL REFERENCES open_electives(id) ON DELETE RESTRICT,
      subject_id INTEGER NOT NULL REFERENCES open_elective_subjects(id) ON DELETE RESTRICT,
      faculty_assignment_id INTEGER NOT NULL REFERENCES open_elective_faculty_assignments(id) ON DELETE RESTRICT,
      faculty_id INTEGER NOT NULL REFERENCES faculty(id) ON DELETE RESTRICT,
      registration_timestamp TEXT NOT NULL,
      status TEXT DEFAULT 'CONFIRMED' CHECK(status IN ('CONFIRMED', 'CANCELLED')),
      UNIQUE(student_id, elective_id)
    );

    CREATE INDEX IF NOT EXISTS idx_oe_reg_assignment ON open_elective_registrations(faculty_assignment_id, status);
    CREATE INDEX IF NOT EXISTS idx_oe_reg_student ON open_elective_registrations(student_id, elective_id, status);
    CREATE INDEX IF NOT EXISTS idx_oe_subjects_elective ON open_elective_subjects(elective_id, is_active);
    CREATE INDEX IF NOT EXISTS idx_oe_faculty_subject ON open_elective_faculty_assignments(subject_id, is_active);

    -- Automatic Email Notifications & Audit Trail
    CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      recipient_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      email_type TEXT NOT NULL DEFAULT 'SELECTION_CONFIRMATION',
      status TEXT NOT NULL CHECK(status IN ('SENT', 'FAILED', 'PENDING')),
      attempt_count INTEGER NOT NULL DEFAULT 1,
      error_message TEXT,
      sent_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_email_logs_student ON email_logs(student_id, status);
    CREATE INDEX IF NOT EXISTS idx_email_logs_status ON email_logs(status);
    CREATE INDEX IF NOT EXISTS idx_email_logs_created ON email_logs(created_at DESC);

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at TEXT NOT NULL
    );
  `);

  // Migration: Ensure users table CHECK constraint allows FACULTY role
  try {
    const usersTableInfo = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'").get();
    if (usersTableInfo && usersTableInfo.sql && !usersTableInfo.sql.includes('FACULTY')) {
      db.exec('PRAGMA foreign_keys = OFF;');
      db.exec('BEGIN IMMEDIATE;');
      try {
        db.exec(`
          CREATE TABLE users_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('ADMIN', 'STUDENT', 'FACULTY')),
            created_at TEXT NOT NULL
          );
          INSERT INTO users_new (id, username, password_hash, role, created_at)
          SELECT id, username, password_hash, role, created_at FROM users;
          DROP TABLE users;
          ALTER TABLE users_new RENAME TO users;
        `);
        db.exec('COMMIT;');
        console.log('[DB Migration] Upgraded users table to support FACULTY role.');
      } catch (migErr) {
        db.exec('ROLLBACK;');
        throw migErr;
      } finally {
        db.exec('PRAGMA foreign_keys = ON;');
      }
    }
  } catch (e) {
    console.error('[DB Migration] users table migration error:', e);
  }

  // Migration: Add user_id to faculty table
  try {
    db.prepare("ALTER TABLE faculty ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE SET NULL").run();
  } catch (e) {}

  // Migration: Add elective_group and parent_subject_id to subjects table
  try {
    db.prepare("ALTER TABLE subjects ADD COLUMN elective_group TEXT DEFAULT NULL").run();
  } catch (e) {}
  try {
    db.prepare("ALTER TABLE subjects ADD COLUMN parent_subject_id INTEGER REFERENCES subjects(id)").run();
  } catch (e) {}

  // Ensure default administrator account exists
  const adminCheck = db.prepare('SELECT id FROM users WHERE role = ? LIMIT 1').get('ADMIN');
  if (!adminCheck) {
    const passwordHash = bcrypt.hashSync('deptaiml', 10);
    const now = new Date().toISOString();
    const insertAdmin = db.prepare('INSERT INTO users (username, password_hash, role, created_at) VALUES (?, ?, ?, ?)');
    const result = insertAdmin.run('cseaiml@rgmcet.edu.in', passwordHash, 'ADMIN', now);
    
    // Log creation in audit logs
    const logStmt = db.prepare(`
      INSERT INTO audit_logs (user_id, action, entity, entity_id, details, ip_address, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    logStmt.run(result.lastInsertRowid, 'SYSTEM_INIT', 'SYSTEM', null, 'Initial administrator account created (username: cseaiml@rgmcet.edu.in)', '127.0.0.1', now);
    console.log('Default administrator account created with username: cseaiml@rgmcet.edu.in');
  }
}

// Transaction wrapper for atomic operations
function withTransaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

initDatabase();

module.exports = {
  db,
  withTransaction
};
