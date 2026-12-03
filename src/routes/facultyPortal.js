const express = require('express');
const router = express.Router();
const { db } = require('../config/database');
const { authenticateToken, requireFaculty } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');
const { getFacultyAvailability } = require('../utils/facultyAvailability');

// All faculty portal routes require FACULTY authentication
router.use(authenticateToken);
router.use(requireFaculty);

function escapeCSV(val) {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

function getFacultyMappingsWithCounts(facultyId) {
  const mappings = db.prepare(`
    SELECT
      m.id as mapping_id,
      m.academic_year,
      m.semester,
      m.capacity,
      m.target_group,
      m.status as mapping_status,
      s.id as subject_id,
      s.code as subject_code,
      s.name as subject_name,
      s.department as subject_department,
      s.credits as subject_credits,
      (
        SELECT COUNT(*)
        FROM selections sel
        WHERE sel.mapping_id = m.id AND sel.status = 'CONFIRMED'
      ) as allocated_seats
    FROM faculty_subject_mappings m
    JOIN subjects s ON m.subject_id = s.id
    WHERE m.faculty_id = ?
    ORDER BY m.academic_year ASC, m.semester ASC, s.code ASC, m.target_group ASC
  `).all(facultyId);

  return mappings.map(m => {
    const availability = getFacultyAvailability(m.allocated_seats, m.capacity);
    return {
      ...m,
      ...availability,
      available_seats: Math.max(0, m.capacity - m.allocated_seats),
      occupancy_pct: m.capacity > 0 ? Math.round((m.allocated_seats / m.capacity) * 100) : 0
    };
  });
}

function queryFacultySelections(facultyId, { mapping_id, target_group, search } = {}) {
  let sql = `
    SELECT
      sel.id as selection_id,
      sel.mapping_id,
      sel.reserved_at,
      sel.status,
      stu.id as student_id,
      stu.reg_no,
      stu.name as student_name,
      stu.academic_year,
      stu.semester,
      stu.section as cohort_group,
      stu.email as student_email,
      stu.phone as student_phone,
      sub.id as subject_id,
      sub.code as subject_code,
      sub.name as subject_name,
      m.target_group as mapping_target_group,
      m.capacity as mapping_capacity
    FROM selections sel
    JOIN students stu ON sel.student_id = stu.id
    JOIN subjects sub ON sel.subject_id = sub.id
    JOIN faculty_subject_mappings m ON sel.mapping_id = m.id
    WHERE sel.faculty_id = ? AND sel.status = 'CONFIRMED'
  `;

  const params = [facultyId];

  if (mapping_id && mapping_id !== 'ALL') {
    sql += ` AND sel.mapping_id = ?`;
    params.push(parseInt(mapping_id, 10));
  }

  if (target_group && target_group !== 'ALL') {
    sql += ` AND stu.section = ?`;
    params.push(target_group);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    sql += ` AND (stu.reg_no LIKE ? OR stu.name LIKE ? OR stu.email LIKE ? OR sub.code LIKE ? OR sub.name LIKE ?)`;
    params.push(term, term, term, term, term);
  }

  sql += ` ORDER BY sel.reserved_at DESC, stu.reg_no ASC`;

  return db.prepare(sql).all(...params);
}

// GET /api/faculty-portal/dashboard - Faculty profile, assigned subject mappings, and summary stats
router.get('/dashboard', (req, res) => {
  try {
    const mappings = getFacultyMappingsWithCounts(req.faculty.id);
    const totalCapacity = mappings.reduce((sum, m) => sum + (m.mapping_status === 'ACTIVE' ? m.capacity : 0), 0);
    const totalAllocated = mappings.reduce((sum, m) => sum + m.allocated_seats, 0);
    const totalRemaining = Math.max(0, totalCapacity - totalAllocated);

    const activeRounds = db.prepare(`
      SELECT id, name, academic_year, semester, target_group, start_time, end_time, status
      FROM selection_rounds
      WHERE status IN ('ACTIVE', 'PAUSED')
      ORDER BY created_at DESC
    `).all();

    res.json({
      success: true,
      faculty: req.faculty,
      mappings,
      stats: {
        total_mappings: mappings.length,
        total_capacity: totalCapacity,
        total_allocated: totalAllocated,
        total_remaining: totalRemaining,
        occupancy_pct: totalCapacity > 0 ? Math.round((totalAllocated / totalCapacity) * 100) : 0
      },
      active_rounds: activeRounds
    });
  } catch (error) {
    console.error('Error loading faculty dashboard:', error);
    res.status(500).json({ success: false, message: 'Failed to load faculty dashboard: ' + error.message });
  }
});

// GET /api/faculty-portal/live-selections - Live confirmed students for this faculty
router.get('/live-selections', (req, res) => {
  try {
    const { mapping_id, target_group, search } = req.query;
    const selections = queryFacultySelections(req.faculty.id, { mapping_id, target_group, search });
    const mappings = getFacultyMappingsWithCounts(req.faculty.id);

    const totalCapacity = mappings.reduce((sum, m) => sum + (m.mapping_status === 'ACTIVE' ? m.capacity : 0), 0);
    const totalAllocated = mappings.reduce((sum, m) => sum + m.allocated_seats, 0);

    res.json({
      success: true,
      selections,
      mappings,
      stats: {
        total_mappings: mappings.length,
        total_capacity: totalCapacity,
        total_allocated: totalAllocated,
        total_remaining: Math.max(0, totalCapacity - totalAllocated),
        occupancy_pct: totalCapacity > 0 ? Math.round((totalAllocated / totalCapacity) * 100) : 0
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching faculty live selections:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve live student selections: ' + error.message });
  }
});

// GET /api/faculty-portal/export-students - Export faculty's confirmed student list as CSV
router.get('/export-students', (req, res) => {
  try {
    const { mapping_id, target_group, search } = req.query;
    const records = queryFacultySelections(req.faculty.id, { mapping_id, target_group, search });

    // Sort by cohort and registration number for clean academic roster export
    records.sort((a, b) => {
      if (a.subject_code !== b.subject_code) return a.subject_code.localeCompare(b.subject_code);
      if (a.cohort_group !== b.cohort_group) return a.cohort_group.localeCompare(b.cohort_group);
      return a.reg_no.localeCompare(b.reg_no);
    });

    const headers = [
      'Sl. No',
      'Registration Number',
      'Student Name',
      'Academic Year',
      'Semester',
      'Cohort Group',
      'College Email',
      'Subject Code',
      'Subject Name',
      'Faculty Code',
      'Faculty Name',
      'Allocation Timestamp',
      'Selection Status'
    ];

    let csvContent = '\uFEFF' + headers.join(',') + '\r\n';

    records.forEach((r, idx) => {
      const email = r.student_email || `${r.reg_no.toLowerCase()}@rgmcet.edu.in`;
      const row = [
        idx + 1,
        escapeCSV(r.reg_no),
        escapeCSV(r.student_name),
        escapeCSV(`Year ${r.academic_year}`),
        escapeCSV(`Sem ${r.semester}`),
        escapeCSV(r.cohort_group),
        escapeCSV(email),
        escapeCSV(r.subject_code),
        escapeCSV(r.subject_name),
        escapeCSV(req.faculty.faculty_code),
        escapeCSV(req.faculty.name),
        escapeCSV(new Date(r.reserved_at).toLocaleString()),
        escapeCSV(r.status)
      ];
      csvContent += row.join(',') + '\r\n';
    });

    const safeFacCode = req.faculty.faculty_code.replace(/[^A-Za-z0-9_-]/g, '_');
    const datePart = new Date().toISOString().slice(0, 10);
    const filename = `RGMCET_${safeFacCode}_Students_${datePart}.csv`;

    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    logAudit(
      req.user.id,
      'EXPORT_FACULTY_STUDENTS',
      'REPORT',
      req.faculty.id,
      `Faculty ${req.faculty.faculty_code} exported ${records.length} student records`,
      clientIp
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  } catch (error) {
    console.error('Error exporting faculty student list:', error);
    res.status(500).send('Export failed: ' + error.message);
  }
});

module.exports = router;
