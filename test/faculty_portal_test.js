const os = require('os');
const path = require('path');
const fs = require('fs');

// Use isolated temp directory so production data/fssp.db is untouched
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fssp-faculty-test-'));
process.env.DATA_DIR = tempDir;

const app = require('../src/server');
const { db } = require('../src/config/database');

let server;
let baseUrl;

async function startServer() {
  return new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://localhost:${server.address().port}`;
      resolve();
    });
  });
}

function stopServer() {
  return new Promise((resolve) => {
    if (server) server.close(resolve);
    else resolve();
  });
}

async function req(urlPath, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch (_) {
    data = text;
  }
  return { status: res.status, ok: res.ok, headers: res.headers, data, text };
}

async function run() {
  let passed = 0;
  let failed = 0;

  function assert(cond, msg) {
    if (cond) {
      console.log(` [PASS] ${msg}`);
      passed++;
    } else {
      console.error(` [FAIL] ${msg}`);
      failed++;
    }
  }

  await startServer();
  console.log(`Faculty Portal test server running at ${baseUrl}`);

  try {
    // 1. Faculty login via Administrator tab (role: 'ADMIN') with faculty_code
    const loginCode = await req('/api/auth/login', {
      method: 'POST',
      body: { username: 'FAC001', password: 'FAC001', role: 'ADMIN' }
    });
    assert(loginCode.status === 200 && loginCode.data.success && loginCode.data.user.role === 'FACULTY', 'Faculty logs in via Administrator form with faculty_code');
    assert(loginCode.data.faculty && loginCode.data.faculty.faculty_code === 'FAC001', 'Login response includes faculty profile');
    const fac1Token = loginCode.data.token;

    // 2. Faculty login via Administrator tab with college email
    const loginEmail = await req('/api/auth/login', {
      method: 'POST',
      body: { username: 'fac002@rgmcet.edu.in', password: 'fac002', role: 'ADMIN' }
    });
    assert(loginEmail.status === 200 && loginEmail.data.success && loginEmail.data.faculty.faculty_code === 'FAC002', 'Faculty logs in via Administrator form with college email');

    // 2b. Actual Admin still logs in as ADMIN
    const adminLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { username: 'cseaiml@rgmcet.edu.in', password: 'deptaiml', role: 'ADMIN' }
    });
    assert(adminLogin.status === 200 && adminLogin.data.success && adminLogin.data.user.role === 'ADMIN', 'Admin credentials still log in as ADMIN');

    // 3. Invalid password rejected
    const badPw = await req('/api/auth/login', {
      method: 'POST',
      body: { username: 'FAC001', password: 'wrongpassword', role: 'FACULTY' }
    });
    assert(badPw.status === 401, 'Invalid faculty password is rejected with 401');

    // 4. /api/auth/me returns faculty profile
    const meRes = await req('/api/auth/me', {
      headers: { Authorization: `Bearer ${fac1Token}` }
    });
    assert(meRes.status === 200 && meRes.data.user.role === 'FACULTY' && meRes.data.faculty.faculty_code === 'FAC001', '/api/auth/me returns faculty profile');

    // 5. Role isolation checks
    const adminRouteAttempt = await req('/api/faculty', {
      headers: { Authorization: `Bearer ${fac1Token}` }
    });
    assert(adminRouteAttempt.status === 403, 'Faculty token cannot access Admin /api/faculty route');

    // 6. Faculty dashboard
    const dashRes = await req('/api/faculty-portal/dashboard', {
      headers: { Authorization: `Bearer ${fac1Token}` }
    });
    assert(dashRes.status === 200 && dashRes.data.success && Array.isArray(dashRes.data.mappings) && dashRes.data.mappings.length > 0, 'Faculty dashboard returns assigned subject mappings');

    // 7. Pick a Group 1 student and create a confirmed selection for FAC_AIML_01's mapping
    const fac1Mapping = dashRes.data.mappings[0];
    const studentRow = db.prepare("SELECT * FROM students WHERE section = ? AND academic_year = ? AND semester = ? LIMIT 1")
      .get(fac1Mapping.target_group === 'ALL' ? 'Group 1' : fac1Mapping.target_group, fac1Mapping.academic_year, fac1Mapping.semester);

    const stuLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { username: studentRow.reg_no, password: studentRow.reg_no, role: 'STUDENT' }
    });
    assert(stuLogin.status === 200 && stuLogin.data.success, `Student ${studentRow.reg_no} logged in`);
    const stuToken = stuLogin.data.token;

    // Student cannot access faculty portal
    const stuToFacAttempt = await req('/api/faculty-portal/live-selections', {
      headers: { Authorization: `Bearer ${stuToken}` }
    });
    assert(stuToFacAttempt.status === 403, 'Student token cannot access /api/faculty-portal/live-selections');

    // Insert a confirmed selection directly (or via batch endpoint) to verify live monitoring & export
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO selections (student_id, subject_id, faculty_id, mapping_id, status, reserved_at)
      VALUES (?, ?, ?, ?, 'CONFIRMED', ?)
    `).run(studentRow.id, fac1Mapping.subject_id, fac1Mapping.mapping_id ? loginCode.data.faculty.id : loginCode.data.faculty.id, fac1Mapping.mapping_id, now);

    // 8. Live selections endpoint reflects the student immediately
    const liveRes = await req('/api/faculty-portal/live-selections', {
      headers: { Authorization: `Bearer ${fac1Token}` }
    });
    assert(
      liveRes.status === 200 &&
      liveRes.data.selections.some(s => s.reg_no === studentRow.reg_no && s.mapping_id === fac1Mapping.mapping_id),
      'Live selections endpoint returns newly confirmed student'
    );

    // 9. Search filter works
    const searchRes = await req(`/api/faculty-portal/live-selections?search=${encodeURIComponent(studentRow.reg_no)}`, {
      headers: { Authorization: `Bearer ${fac1Token}` }
    });
    assert(searchRes.status === 200 && searchRes.data.selections.length === 1, 'Search filter returns matching student');

    // 10. Export CSV endpoint returns valid CSV with student row
    const exportRes = await req(`/api/faculty-portal/export-students?mapping_id=${fac1Mapping.mapping_id}`, {
      headers: { Authorization: `Bearer ${fac1Token}` }
    });
    assert(
      exportRes.status === 200 &&
      (exportRes.headers.get('content-type') || '').includes('text/csv') &&
      exportRes.text.includes('Registration Number') &&
      exportRes.text.includes(studentRow.reg_no) &&
      exportRes.text.includes(studentRow.name),
      'Export CSV returns valid CSV containing the selected student'
    );
  } finally {
    await stopServer();
    try {
      db.close();
    } catch (_) {}
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  console.log(`\nFACULTY PORTAL TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
