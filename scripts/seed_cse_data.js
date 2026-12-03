/**
 * RGMCET Department of CSE - Complete Seed Data
 * Clears AIML data and seeds:
 * - 52 CSE Faculty Members (FAC001 - FAC052)
 * - 431 Year 3 CSE Students (seed_all_students.js)
 * - 377 Year 2 CSE Students (seed_year2_students.js)
 * - CSE III-I & II-II Subjects, Faculty-Subject Mappings, and Active Selection Rounds
 */

const { db } = require('../src/config/database');
const { seedYear3Students } = require('./seed_all_students');
const { seedYear2Students } = require('./seed_year2_students');
const { seedYear2Subjects } = require('./seed_year2_subjects');

const CSE_FACULTY = [
  { code: 'FAC001', name: 'Dr. B. Bhaskara Rao', designation: 'Associate Professor & HOD', qualification: 'M.Tech & Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/1.pdf' },
  { code: 'FAC002', name: 'Dr. K. Subba Reddy', designation: 'Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/1.pdf' },
  { code: 'FAC003', name: 'Dr. N. Madhusudhana Reddy', designation: 'Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/2.pdf' },
  { code: 'FAC004', name: 'Dr. Rajaboina Raja Kumar', designation: 'Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/3.pdf' },
  { code: 'FAC005', name: 'Dr. G. Sunil Vijaya Kumar', designation: 'Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/4.pdf' },
  { code: 'FAC006', name: 'Dr. M. Sravan Kumar Reddy', designation: 'Associate Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/5.pdf' },
  { code: 'FAC007', name: 'Dr. P. Prathap Naidu', designation: 'Associate Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/6.pdf' },
  { code: 'FAC008', name: 'Dr. K. Narsimhulu', designation: 'Associate Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/7.pdf' },
  { code: 'FAC009', name: 'Dr. K. Nageswara Reddy', designation: 'Associate Professor', qualification: 'Ph.D', specialization: 'Software Engineering & OOAD', profile_image: 'assets/img/teacher/cse/Profiles/8.pdf' },
  { code: 'FAC010', name: 'Dr. P. Sreedevi', designation: 'Associate Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/9.pdf' },
  { code: 'FAC011', name: 'Dr. N. Ramanjaneya Reddy', designation: 'Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/10.pdf' },
  { code: 'FAC012', name: 'Dr. M. Ayyavaraiah', designation: 'Assistant Professor', qualification: 'Ph.D', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/11.pdf' },
  { code: 'FAC013', name: 'Dr. B. Rama Subbaiah', designation: 'Assistant Professor', qualification: 'Ph.D', specialization: 'OOAD & Systems', profile_image: 'assets/img/teacher/cse/Profiles/12.pdf' },
  { code: 'FAC014', name: 'P. Naveen Sundar Kumar', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/13.pdf' },
  { code: 'FAC015', name: 'G. Rajasekhar Reddy', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/14.pdf' },
  { code: 'FAC016', name: 'Hrishikesava Reddy C', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/15.pdf' },
  { code: 'FAC017', name: 'Chaitanya Nukala', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/16.pdf' },
  { code: 'FAC018', name: 'K. Janardhan', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/17.pdf' },
  { code: 'FAC019', name: 'Bana Swetha', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/18.pdf' },
  { code: 'FAC020', name: 'Vaka Murali Mohan', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/19.pdf' },
  { code: 'FAC021', name: 'Komerollu R. Harinath', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Object-Oriented Design & Architecture', profile_image: 'assets/img/teacher/cse/Profiles/20.pdf' },
  { code: 'FAC022', name: 'D. Sravanthi', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/21.pdf' },
  { code: 'FAC023', name: 'Y. Durga Tejaswi', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/22.pdf' },
  { code: 'FAC024', name: 'D. Karishma', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/23.pdf' },
  { code: 'FAC025', name: 'K. Viswanath', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/24.pdf' },
  { code: 'FAC026', name: 'S. Tahseen Banu', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Networks & Security', profile_image: 'assets/img/teacher/cse/Profiles/25.pdf' },
  { code: 'FAC027', name: 'S. Rubiya Parveen', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/26.pdf' },
  { code: 'FAC028', name: 'B.V. Chandra Sekhar', designation: 'Assistant Professor', qualification: 'M.Tech (Ph.D)', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/27.pdf' },
  { code: 'FAC029', name: 'A. Ramesh', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/28.pdf' },
  { code: 'FAC030', name: 'Tiriveedhi Gurappa', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/29.pdf' },
  { code: 'FAC031', name: 'Puvvada Sucharitha', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/30.pdf' },
  { code: 'FAC032', name: 'T. Suvarna', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/31.pdf' },
  { code: 'FAC033', name: 'M. Vishalakshi', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/32.pdf' },
  { code: 'FAC034', name: 'G. V. S. Sowmya', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/33.pdf' },
  { code: 'FAC035', name: 'P. Udayini', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/34.pdf' },
  { code: 'FAC036', name: 'B. Venkatesh', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/35.pdf' },
  { code: 'FAC037', name: 'K. Nagendra', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/36.pdf' },
  { code: 'FAC038', name: 'P. Solomanraj', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/37.pdf' },
  { code: 'FAC039', name: 'P. Hadely Moses', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/38.pdf' },
  { code: 'FAC040', name: 'P. Aruna', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/39.pdf' },
  { code: 'FAC041', name: 'M. Mahaboob Peera', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/40.pdf' },
  { code: 'FAC042', name: 'S. Praveen Kumar', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/41.pdf' },
  { code: 'FAC043', name: 'G. Anjani Reddy', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/42.pdf' },
  { code: 'FAC044', name: 'B. Chandana', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/43.pdf' },
  { code: 'FAC045', name: 'G. Ravanika', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/44.pdf' },
  { code: 'FAC046', name: 'G. Tharunya', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/45.pdf' },
  { code: 'FAC047', name: 'B. Teja Manikanteswari', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/46.pdf' },
  { code: 'FAC048', name: 'Thamisetty Sravani', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/47.pdf' },
  { code: 'FAC049', name: 'K. Jayasri', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/48.pdf' },
  { code: 'FAC050', name: 'Yandapalli Suresh Reddy', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/49.pdf' },
  { code: 'FAC051', name: 'B. Sudheshna Devi', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Science & Engineering', profile_image: 'assets/img/teacher/cse/Profiles/50.pdf' },
  { code: 'FAC052', name: 'Ms. K. Lakshmi Rupa', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Computer Networks & Systems', profile_image: 'assets/img/teacher/cse/Profiles/LAKSHMI.pdf' }
];

function seedCSEData(databaseInstance) {
  const d = databaseInstance || db;
  const now = new Date().toISOString();
  const thirtyDaysLater = new Date(Date.now() + 30 * 86400000).toISOString();

  console.log('=== [SEED CSE DATA] Clearing AIML data and seeding CSE Department data ===');

  d.exec('PRAGMA foreign_keys = OFF;');
  d.exec('BEGIN IMMEDIATE;');

  try {
    // 1. Clear all previous student, faculty, subject, mapping, round, and selection data
    d.exec(`
      DELETE FROM email_logs;
      DELETE FROM open_elective_registrations;
      DELETE FROM open_elective_faculty_assignments;
      DELETE FROM open_elective_subjects;
      DELETE FROM open_electives;
      DELETE FROM selections;
      DELETE FROM faculty_subject_mappings;
      DELETE FROM selection_rounds;
      DELETE FROM subjects;
      DELETE FROM students;
      DELETE FROM faculty;
      DELETE FROM users WHERE role IN ('STUDENT', 'FACULTY');
    `);

    // 2. Seed 52 CSE Faculty members
    const insertFaculty = d.prepare(`
      INSERT INTO faculty (
        faculty_code, name, designation, qualification, specialization,
        email, phone, profile_image, description, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, 'ACTIVE', ?, ?)
    `);

    for (const f of CSE_FACULTY) {
      insertFaculty.run(
        f.code,
        f.name,
        f.designation,
        f.qualification,
        f.specialization,
        `${f.code.toLowerCase()}@rgmcet.edu.in`,
        f.profile_image,
        `${f.designation} in Department of CSE, RGMCET.`,
        now,
        now
      );
    }

    // 3. Seed III-I & III-II CSE Subjects & Rounds
    const insertSubject = d.prepare(`
      INSERT OR IGNORE INTO subjects (
        code, name, academic_year, semester, department, credits, status, created_at
      ) VALUES (?, ?, ?, ?, 'Computer Science & Engineering', ?, 'ACTIVE', ?)
    `);

    insertSubject.run('CS501', 'Computer Networks', 3, 5, 3, now);
    insertSubject.run('CS502', 'OOAD', 3, 5, 3, now);
    insertSubject.run('CS601', 'Machine Learning', 3, 6, 3, now);
    insertSubject.run('CS602', 'Compiler Design', 3, 6, 3, now);
    insertSubject.run('CS603', 'Cryptography & Network Security', 3, 6, 3, now);
    insertSubject.run('CS604', 'Cloud Computing', 3, 6, 3, now);

    // Map Year 3 Sem 6 subjects across Group 1 & Group 2
    const insertY3Map = d.prepare(`
      INSERT OR IGNORE INTO faculty_subject_mappings (
        faculty_id, subject_id, academic_year, semester, capacity, target_group, status, created_at
      ) VALUES (?, ?, 3, 6, ?, ?, 'ACTIVE', ?)
    `);

    const sem6Mappings = [
      { code: 'CS601', facCodes: ['FAC001', 'FAC002', 'FAC003'] },
      { code: 'CS602', facCodes: ['FAC004', 'FAC005', 'FAC006'] },
      { code: 'CS603', facCodes: ['FAC007', 'FAC008', 'FAC026'] },
      { code: 'CS604', facCodes: ['FAC010', 'FAC011', 'FAC012'] }
    ];

    for (const item of sem6Mappings) {
      const sub = d.prepare('SELECT id FROM subjects WHERE code = ?').get(item.code);
      if (!sub) continue;
      for (const fCode of item.facCodes) {
        const fac = d.prepare('SELECT id FROM faculty WHERE faculty_code = ?').get(fCode);
        if (!fac) continue;
        insertY3Map.run(fac.id, sub.id, 78, 'Group 1', now);
        insertY3Map.run(fac.id, sub.id, 78, 'Group 2', now);
      }
    }

    // Active Selection Rounds for Year 3 (Group 1 & Group 2)
    const insertRound = d.prepare(`
      INSERT INTO selection_rounds (name, academic_year, semester, target_group, start_time, end_time, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?)
    `);
    insertRound.run('III-II CSE Faculty Selection - Group 1', 3, 6, 'Group 1', now, thirtyDaysLater, now);
    insertRound.run('III-II CSE Faculty Selection - Group 2', 3, 6, 'Group 2', now, thirtyDaysLater, now);

    d.exec('COMMIT');
  } catch (err) {
    d.exec('ROLLBACK');
    d.exec('PRAGMA foreign_keys = ON;');
    throw err;
  }

  d.exec('PRAGMA foreign_keys = ON;');

  // 4. Seed Year 3 (431) & Year 2 (377) CSE Students and Year 2 Subjects/Mappings/Rounds
  seedYear3Students(d);
  seedYear2Students(d);
  seedYear2Subjects(d);

  console.log('=== [SEED CSE DATA] Completed successfully: 52 CSE Faculty, 808 CSE Students (431 Year 3 + 377 Year 2). ===');
}

if (require.main === module) {
  seedCSEData(db);
}

module.exports = { seedCSEData, CSE_FACULTY };
