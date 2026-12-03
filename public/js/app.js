/**
 * Faculty–Student Selection Portal (FSSP)
 * Core Application Engine & State Manager
 */

const STATE = {
  token: localStorage.getItem('fssp_token') || null,
  user: null,
  student: null,
  faculty: null,
  activeAdminTab: 'dashboard',
  activeStudentTab: 'subjects',
  liveInterval: null,
  facultyLiveInterval: null
};

// --- Toast Notifications ---
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const icons = {
    success: 'fa-circle-check text-emerald-500',
    error: 'fa-circle-exclamation text-rose-500',
    warning: 'fa-triangle-exclamation text-amber-500',
    info: 'fa-circle-info text-blue-500'
  };

  const borders = {
    success: 'border-emerald-200 bg-emerald-50/90 text-emerald-950',
    error: 'border-rose-200 bg-rose-50/90 text-rose-950',
    warning: 'border-amber-200 bg-amber-50/90 text-amber-950',
    info: 'border-blue-200 bg-blue-50/90 text-blue-950'
  };

  toast.className = `p-4 rounded-xl border shadow-lg backdrop-blur-sm flex items-start gap-3 transition-all duration-300 pointer-events-auto transform translate-y-2 opacity-0 ${borders[type] || borders.info}`;
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info} text-lg mt-0.5"></i>
    <div class="flex-1 text-sm font-medium leading-relaxed">${message}</div>
    <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-slate-600 transition-colors">
      <i class="fa-solid fa-xmark text-xs"></i>
    </button>
  `;

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-x-4');
    setTimeout(() => toast.remove(), 300);
  }, 4500);
}

// --- Global Modal Engine ---
function openModal({ title, body, footer = '', maxWidth = 'max-w-2xl' }) {
  const container = document.getElementById('modal-container');
  const content = document.getElementById('modal-content');
  if (!container || !content) return;

  content.className = `bg-white rounded-2xl shadow-2xl ${maxWidth} w-full max-h-[90vh] flex flex-col overflow-hidden modal-content`;

  content.innerHTML = `
    <div class="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">${title}</h3>
      <button onclick="closeModal()" class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 flex items-center justify-center transition-colors">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
    <div class="p-6 overflow-y-auto flex-1 space-y-4">
      ${body}
    </div>
    ${footer ? `<div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">${footer}</div>` : ''}
  `;

  container.classList.remove('hidden');
}

function closeModal() {
  const container = document.getElementById('modal-container');
  if (container) {
    container.classList.add('hidden');
  }
}

// Close modal when clicking backdrop
window.addEventListener('click', (e) => {
  const container = document.getElementById('modal-container');
  if (e.target === container) {
    closeModal();
  }
});

// Escape key closes modal
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// Escape single & double quotes for inline HTML attributes
function escapeQuote(str) {
  if (!str) return '';
  return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// --- API Client ---
async function apiRequest(endpoint, method = 'GET', body = null) {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (STATE.token) {
    headers['Authorization'] = `Bearer ${STATE.token}`;
  }

  const options = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(endpoint, options);
    const data = await res.json();

    if (res.status === 401) {
      if (endpoint.includes('/api/auth/login')) {
        throw new Error(data.message || 'Invalid credentials.');
      }
      const wasActiveSession = !!STATE.user;
      handleLogout(false);
      if (wasActiveSession) {
        showToast('Session expired. Please log in again.', 'warning');
      }
      return null;
    }

    if (!res.ok) {
      const err = new Error(data.message || 'Server returned an error.');
      err.data = data;
      err.full_subject_id = data.full_subject_id || null;
      err.full_faculty_name = data.full_faculty_name || null;
      err.full_subject_name = data.full_subject_name || null;
      err.full_mapping_id = data.full_mapping_id || null;
      throw err;
    }

    return data;
  } catch (error) {
    console.error(`API Error [${method} ${endpoint}]:`, error);
    throw error;
  }
}

const api = {
  get: (url) => apiRequest(url, 'GET'),
  post: (url, body) => apiRequest(url, 'POST', body),
  put: (url, body) => apiRequest(url, 'PUT', body),
  patch: (url, body) => apiRequest(url, 'PATCH', body),
  delete: (url) => apiRequest(url, 'DELETE')
};

// --- View Navigation & Auth State ---
function setView(viewName) {
  document.getElementById('view-login').classList.add('hidden');
  document.getElementById('view-student').classList.add('hidden');
  const viewFaculty = document.getElementById('view-faculty');
  if (viewFaculty) viewFaculty.classList.add('hidden');
  document.getElementById('view-admin').classList.add('hidden');

  const target = document.getElementById(`view-${viewName}`);
  if (target) {
    target.classList.remove('hidden');
  }

  renderHeaderUserSection();
}

function renderHeaderUserSection() {
  const header = document.getElementById('header-user-section');
  if (!header) return;

  if (!STATE.user) {
    header.innerHTML = '';
    return;
  }

  if (STATE.user.role === 'ADMIN') {
    header.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="text-right hidden sm:block">
          <div class="text-xs font-bold text-white flex items-center justify-end gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Administrator</span>
          </div>
          <div class="text-[11px] text-slate-400 mono-font">${STATE.user.username}</div>
        </div>
        <button onclick="handleLogout()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors">
          <i class="fa-solid fa-arrow-right-from-bracket"></i>
          <span>Sign Out</span>
        </button>
      </div>
    `;
  } else if (STATE.user.role === 'FACULTY') {
    const faculty = STATE.faculty;
    header.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="text-right hidden sm:block">
          <div class="text-xs font-bold text-white">${faculty ? faculty.name : STATE.user.username}</div>
          <div class="text-[11px] text-indigo-300 mono-font">${faculty ? faculty.faculty_code : ''}</div>
        </div>
        <button onclick="handleLogout()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors">
          <i class="fa-solid fa-arrow-right-from-bracket"></i>
          <span>Sign Out</span>
        </button>
      </div>
    `;
  } else if (STATE.user.role === 'STUDENT') {
    const student = STATE.student;
    header.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="text-right hidden sm:block">
          <div class="text-xs font-bold text-white">${student ? student.name : STATE.user.username}</div>
          <div class="text-[11px] text-blue-300 mono-font">${student ? student.reg_no : ''}</div>
        </div>
        <button onclick="handleLogout()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors">
          <i class="fa-solid fa-arrow-right-from-bracket"></i>
          <span>Sign Out</span>
        </button>
      </div>
    `;
  }
}

// --- Login Handlers ---
function switchLoginRole(role) {
  const tabStudent = document.getElementById('tab-student');
  const tabAdmin = document.getElementById('tab-admin');
  const roleInput = document.getElementById('login-role');
  const labelUsername = document.getElementById('label-username');
  const inputUsername = document.getElementById('login-username');
  const iconUsername = document.getElementById('icon-username');
  const helpText = document.getElementById('student-help-text');

  const activeTabClass = 'py-2.5 text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-2 bg-white text-blue-600 shadow-sm';
  const inactiveTabClass = 'py-2.5 text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900';

  roleInput.value = role;

  tabStudent.className = role === 'STUDENT' ? activeTabClass : inactiveTabClass;
  tabAdmin.className = role === 'ADMIN' ? activeTabClass : inactiveTabClass;

  if (role === 'STUDENT') {
    labelUsername.textContent = 'Registration Number or College Email';
    inputUsername.placeholder = 'e.g. 24091A0501 or 24091a0501@rgmcet.edu.in';
    iconUsername.className = 'fa-solid fa-id-card';
    helpText.innerHTML = 'Students log in with their Reg No or College Email (<span class="mono-font text-blue-600">regno@rgmcet.edu.in</span>). Password is your Reg No.';
  } else {
    labelUsername.textContent = 'Admin Email or Faculty Code / Email';
    inputUsername.placeholder = 'e.g. cseaiml@rgmcet.edu.in or FAC001';
    iconUsername.className = 'fa-solid fa-user-shield';
    helpText.innerHTML = 'Administrators and Faculty sign in here. Faculty can use their Faculty Code or College Email (default password: <span class="mono-font text-blue-600">Faculty Code</span>).';
  }
}

function fillAdminCredentials() {
  switchLoginRole('ADMIN');
  document.getElementById('login-username').value = 'cseaiml@rgmcet.edu.in';
  document.getElementById('login-password').value = 'deptaiml';
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const role = document.getElementById('login-role').value;
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('btn-login-submit');

  if (!username || !password) {
    showToast('Please enter both username/registration number and password.', 'error');
    return;
  }

  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i><span>Verifying...</span>`;

  try {
    const res = await api.post('/api/auth/login', { username, password, role });
    if (res && res.success) {
      STATE.token = res.token;
      STATE.user = res.user;
      STATE.student = res.student || null;
      STATE.faculty = res.faculty || null;
      localStorage.setItem('fssp_token', res.token);

      const welcomeName = res.student ? res.student.name : (res.faculty ? res.faculty.name : res.user.username);
      showToast(`Welcome, ${welcomeName}!`, 'success');

      if (res.user.role === 'ADMIN') {
        setView('admin');
        if (typeof switchAdminTab === 'function') {
          switchAdminTab('dashboard');
        } else if (window.switchAdminTab) {
          window.switchAdminTab('dashboard');
        } else {
          setTimeout(() => {
            if (typeof switchAdminTab === 'function') switchAdminTab('dashboard');
            else if (window.switchAdminTab) window.switchAdminTab('dashboard');
          }, 100);
        }
      } else if (res.user.role === 'FACULTY') {
        setView('faculty');
        if (typeof initFacultyPortal === 'function') {
          initFacultyPortal();
        }
      } else {
        setView('student');
        initStudentPortal();
      }
    }
  } catch (err) {
    showToast(err.message || 'Login failed. Please check your credentials.', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

function handleLogout(notify = true) {
  STATE.token = null;
  STATE.user = null;
  STATE.student = null;
  STATE.faculty = null;
  localStorage.removeItem('fssp_token');
  if (STATE.liveInterval) {
    clearInterval(STATE.liveInterval);
    STATE.liveInterval = null;
  }
  if (STATE.facultyLiveInterval) {
    clearInterval(STATE.facultyLiveInterval);
    STATE.facultyLiveInterval = null;
  }
  setView('login');
  if (notify) {
    showToast('You have signed out successfully.', 'info');
  }
}

async function checkSession() {
  if (!STATE.token) {
    setView('login');
    return;
  }

  try {
    const res = await api.get('/api/auth/me');
    if (res && res.success) {
      STATE.user = res.user;
      STATE.student = res.student || null;
      STATE.faculty = res.faculty || null;

      if (res.user.role === 'ADMIN') {
        setView('admin');
        if (typeof switchAdminTab === 'function') {
          switchAdminTab('dashboard');
        } else if (window.switchAdminTab) {
          window.switchAdminTab('dashboard');
        } else {
          setTimeout(() => {
            if (typeof switchAdminTab === 'function') switchAdminTab('dashboard');
            else if (window.switchAdminTab) window.switchAdminTab('dashboard');
          }, 100);
        }
      } else if (res.user.role === 'FACULTY') {
        setView('faculty');
        if (typeof initFacultyPortal === 'function') {
          initFacultyPortal();
        }
      } else if (res.user.role === 'STUDENT') {
        setView('student');
        initStudentPortal();
      }
    } else {
      handleLogout(false);
    }
  } catch (err) {
    handleLogout(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  checkSession();
});

// --- Shared Official RGMCET PDF Export Engine ---
function loadImageAsDataUrl(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch (_) {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function escapePdfHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function openRosterPrintFallback({
  title,
  metaLeftTop,
  metaRightTop,
  scopeLabel,
  totalCount,
  generatedAt,
  head,
  rows,
  signatureLeft,
  signatureRight
}) {
  const win = window.open('', '_blank', 'width=950,height=720');
  if (!win) {
    showToast('Please allow pop-ups to print/save as PDF.', 'warning');
    return;
  }

  const headHtml = `<tr>${head.map(h => `<th>${escapePdfHtml(h)}</th>`).join('')}</tr>`;
  const rowsHtml = rows.length
    ? rows.map(r => `<tr>${r.map(c => `<td>${escapePdfHtml(c)}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${head.length}">No records found.</td></tr>`;

  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${escapePdfHtml(title)}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #0f172a; margin: 20px; }
        .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 14px; }
        .header img { height: 56px; width: 56px; object-fit: contain; }
        .header-center { text-align: center; flex: 1; padding: 0 12px; }
        .header-center h1 { font-size: 14px; margin: 0; font-weight: 800; }
        .header-center p { font-size: 11px; margin: 2px 0; color: #334155; }
        .title { text-align: center; font-size: 13px; font-weight: 700; color: #1e3a8a; margin: 10px 0; }
        .meta { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; font-size: 11px; margin-bottom: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
        table { width: 100%; border-collapse: collapse; font-size: 11px; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
        th { background: #1e3a8a; color: #fff; }
        tr:nth-child(even) { background: #f8fafc; }
        .signatures { display: flex; justify-content: space-between; margin-top: 40px; font-size: 11px; font-weight: 700; }
        .footer { border-top: 1px solid #cbd5e1; margin-top: 24px; padding-top: 8px; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
      </style>
    </head>
    <body>
      <div class="header">
        <img src="/college_logo.jpg" alt="RGMCET">
        <div class="header-center">
          <h1>RAJEEV GANDHI MEMORIAL COLLEGE OF ENGINEERING &amp; TECHNOLOGY</h1>
          <p><strong>(AUTONOMOUS)</strong></p>
          <p>Nandyal - 518501, Andhra Pradesh | Department of Computer Science &amp; Engineering</p>
        </div>
        <img src="/cse_logo.png" alt="CSE">
      </div>
      <div class="title">${escapePdfHtml(title)}</div>
      <div class="meta">
        <div><strong>${escapePdfHtml(metaLeftTop[0])}</strong> ${escapePdfHtml(metaLeftTop[1])}</div>
        <div><strong>${escapePdfHtml(metaRightTop[0])}</strong> ${escapePdfHtml(metaRightTop[1])}</div>
        <div><strong>Scope:</strong> ${escapePdfHtml(scopeLabel)}</div>
        <div><strong>Total Records:</strong> ${escapePdfHtml(totalCount)} &bull; <strong>Generated:</strong> ${escapePdfHtml(generatedAt)}</div>
      </div>
      <table>
        <thead>${headHtml}</thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="signatures">
        <span>${escapePdfHtml(signatureLeft)}</span>
        <span>${escapePdfHtml(signatureRight)}</span>
      </div>
      <div class="footer">
        <span>RGMCET (Autonomous) &bull; Dept. of CSE &bull; Faculty-Student Selection Portal</span>
        <span>Generated: ${escapePdfHtml(generatedAt)}</span>
      </div>
      <script>window.onload = function() { window.print(); };</script>
    </body>
    </html>
  `);
  win.document.close();
}

async function generateSelectionRosterPDF(options) {
  const {
    title = 'FACULTY – STUDENT SELECTION LIST',
    metaLeftTop = ['Department:', 'Computer Science & Engineering'],
    metaRightTop = ['Portal:', 'FSSP'],
    scopeLabel = 'All Records',
    totalCount = 0,
    generatedAt = new Date().toLocaleString(),
    head = [],
    rows = [],
    columnStyles = {},
    signatureLeft = 'Signature of Faculty',
    signatureRight = 'Head of the Department (CSE)',
    filename = `RGMCET_Report_${new Date().toISOString().slice(0, 10)}.pdf`
  } = options;

  if (!window.jspdf || !window.jspdf.jsPDF) {
    openRosterPrintFallback({
      title, metaLeftTop, metaRightTop, scopeLabel, totalCount, generatedAt, head, rows, signatureLeft, signatureRight
    });
    return;
  }

  const [collegeLogo, cseLogo] = await Promise.all([
    loadImageAsDataUrl('/college_logo.jpg'),
    loadImageAsDataUrl('/cse_logo.png')
  ]);

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;

  const drawHeader = (isFirstPage) => {
    if (collegeLogo) {
      doc.addImage(collegeLogo, 'PNG', marginX, 8, 16, 16);
    }
    if (cseLogo) {
      doc.addImage(cseLogo, 'PNG', pageWidth - marginX - 16, 8, 16, 16);
    }

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('RAJEEV GANDHI MEMORIAL COLLEGE OF ENGINEERING & TECHNOLOGY', pageWidth / 2, 13, { align: 'center' });

    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text('(AUTONOMOUS)', pageWidth / 2, 17.5, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Nandyal - 518501, Andhra Pradesh  |  Department of Computer Science & Engineering', pageWidth / 2, 22, { align: 'center' });

    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.6);
    doc.line(marginX, 26, pageWidth - marginX, 26);

    if (isFirstPage) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(30, 58, 138);
      doc.text(title, pageWidth / 2, 32, { align: 'center' });

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.3);
      doc.roundedRect(marginX, 35, pageWidth - marginX * 2, 20, 2, 2, 'FD');

      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text(metaLeftTop[0], marginX + 3, 41);
      doc.setFont('helvetica', 'normal');
      doc.text(String(metaLeftTop[1] || '').slice(0, 48), marginX + 24, 41);

      doc.setFont('helvetica', 'bold');
      doc.text(metaRightTop[0], marginX + 106, 41);
      doc.setFont('helvetica', 'normal');
      doc.text(String(metaRightTop[1] || '').slice(0, 35), marginX + 131, 41);

      doc.setFont('helvetica', 'bold');
      doc.text('Scope:', marginX + 3, 46.5);
      doc.setFont('helvetica', 'normal');
      doc.text(String(scopeLabel).slice(0, 75), marginX + 24, 46.5);

      doc.setFont('helvetica', 'bold');
      doc.text('Total Records:', marginX + 3, 52);
      doc.setFont('helvetica', 'normal');
      doc.text(String(totalCount), marginX + 28, 52);

      doc.setFont('helvetica', 'bold');
      doc.text('Generated:', marginX + 106, 52);
      doc.setFont('helvetica', 'normal');
      doc.text(String(generatedAt), marginX + 126, 52);
    }
  };

  const drawFooter = (pageNum, totalPages) => {
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(marginX, pageHeight - 14, pageWidth - marginX, pageHeight - 14);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('RGMCET (Autonomous)  •  Dept. of CSE  •  Faculty-Student Selection Portal', marginX, pageHeight - 9);
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - marginX, pageHeight - 9, { align: 'right' });
  };

  const emptyRow = head.map((_, idx) => (idx === 2 ? 'No confirmed student selections found.' : '-'));

  doc.autoTable({
    startY: 59,
    margin: { top: 30, left: marginX, right: marginX, bottom: 20 },
    head: [head],
    body: rows.length ? rows : [emptyRow],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.5,
      cellPadding: 2,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.2
    },
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles,
    didDrawPage: (data) => {
      drawHeader(data.pageNumber === 1);
    }
  });

  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 70;
  let sigY = finalY + 14;
  if (sigY > pageHeight - 28) {
    doc.addPage();
    drawHeader(false);
    sigY = 44;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(signatureLeft, marginX + 10, sigY);
  doc.text(signatureRight, pageWidth - marginX - 10, sigY, { align: 'right' });

  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(i, totalPages);
  }

  doc.save(filename);
}

// --- Sample-Matched Grouped PDF Generator (Faculty + Subject + Group) ---
function formatAcademicYearSem(year, sem) {
  const romans = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
  const yNum = Number(year);
  const sNum = Number(sem);
  const yrRom = romans[yNum] || String(year || '');
  const semInYear = sNum ? ((sNum - 1) % 2) + 1 : 1;
  const semRom = romans[semInYear] || String(sem || '');
  return `${yrRom}-${semRom}`;
}

function formatShortGroup(section) {
  if (!section) return 'ALL';
  if (section === 'Group 1' || section === 'Group A' || section === 'A') return 'A';
  if (section === 'Group 2' || section === 'Group B' || section === 'B') return 'B';
  return section;
}

function buildGroupedSelectionSections(records) {
  const groupsMap = new Map();

  for (const r of records) {
    const year = r.academic_year || r.student_academic_year;
    const sem = r.semester || r.student_semester;
    const rawGroup = r.cohort_group || r.student_section || r.mapping_target_group || 'ALL';
    const shortGroup = formatShortGroup(rawGroup);
    const subjectCode = r.subject_code || '';
    const subjectName = r.subject_name || '';
    const facultyCode = r.faculty_code || '';
    const facultyName = r.faculty_name || '';
    const regNo = r.reg_no || r.student_reg_no || '';
    const studentName = r.student_name || '';

    const key = `${year}_${sem}_${shortGroup}_${subjectCode}_${facultyCode || facultyName}`;
    if (!groupsMap.has(key)) {
      groupsMap.set(key, {
        year: Number(year) || 0,
        sem: Number(sem) || 0,
        yearSemLabel: formatAcademicYearSem(year, sem),
        groupLabel: shortGroup,
        subjectCode,
        subjectName,
        facultyCode,
        facultyName,
        students: []
      });
    }
    groupsMap.get(key).students.push({ reg_no: regNo, name: studentName });
  }

  const sections = Array.from(groupsMap.values());
  sections.sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    if (a.groupLabel !== b.groupLabel) return a.groupLabel.localeCompare(b.groupLabel);
    if (a.subjectName !== b.subjectName) return a.subjectName.localeCompare(b.subjectName);
    return a.facultyName.localeCompare(b.facultyName);
  });

  for (const sec of sections) {
    sec.students.sort((a, b) => a.reg_no.localeCompare(b.reg_no));
  }

  return sections;
}

async function generateGroupedSelectionWord({
  sections,
  filename = `RGMCET_CSE_Faculty_Student_List_${new Date().toISOString().slice(0, 10)}.doc`
}) {
  if (!sections || !sections.length) {
    showToast('No confirmed student selections available to generate Word document.', 'warning');
    return;
  }

  const [collegeLogo, cseLogo] = await Promise.all([
    loadImageAsDataUrl('/college_logo.jpg'),
    loadImageAsDataUrl('/cse_logo.png')
  ]);

  const sectionsHtml = sections.map((sec, sIdx) => {
    const rowsHtml = sec.students.map((st, i) => `
      <tr>
        <td style="width: 12%; text-align: center; font-weight: bold; border: 1pt solid #000000; padding: 4pt 6pt;">${i + 1}.</td>
        <td style="width: 28%; text-align: left; border: 1pt solid #000000; padding: 4pt 6pt;">${escapePdfHtml(st.reg_no)}</td>
        <td style="width: 60%; text-align: left; border: 1pt solid #000000; padding: 4pt 6pt;">${escapePdfHtml(st.name)}</td>
      </tr>
    `).join('');

    return `
      ${sIdx > 0 ? '<br clear="all" style="page-break-before: always;" />' : ''}
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 6pt; font-family: 'Times New Roman', Times, serif; font-size: 11pt; font-weight: bold;">
        <tr>
          <td style="width: 55%; text-align: left; padding: 2pt 0;">Year &amp; Semester : ${escapePdfHtml(sec.yearSemLabel)}</td>
          <td style="width: 45%; text-align: right; padding: 2pt 0;">Group : ${escapePdfHtml(sec.groupLabel)}</td>
        </tr>
        <tr>
          <td style="width: 55%; text-align: left; padding: 2pt 0;">Subject Name &nbsp;&nbsp;&nbsp;: ${escapePdfHtml(sec.subjectName)}</td>
          <td style="width: 45%; text-align: right; padding: 2pt 0;">Faculty Name : ${escapePdfHtml(sec.facultyName)}</td>
        </tr>
      </table>

      <table style="width: 100%; border-collapse: collapse; font-family: 'Times New Roman', Times, serif; font-size: 10.5pt;">
        <thead>
          <tr>
            <th style="width: 12%; text-align: center; font-weight: bold; border: 1pt solid #000000; padding: 5pt 6pt;">S. No</th>
            <th style="width: 28%; text-align: center; font-weight: bold; border: 1pt solid #000000; padding: 5pt 6pt;">Roll No</th>
            <th style="width: 60%; text-align: center; font-weight: bold; border: 1pt solid #000000; padding: 5pt 6pt;">Student Name</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <p style="text-align: right; font-family: 'Times New Roman', Times, serif; font-size: 11pt; font-weight: bold; margin-top: 28pt; margin-bottom: 0;">HCSE</p>
    `;
  }).join('');

  const headerHtml = `
    <div style="mso-element: header;" id="h1">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="width: 16%; text-align: left; vertical-align: middle;">
            ${collegeLogo ? `<img src="${collegeLogo}" width="62" height="62" alt="RGMCET" />` : ''}
          </td>
          <td style="width: 68%; text-align: center; vertical-align: middle; font-family: Arial, sans-serif;">
            <div style="color: #C8102E; font-weight: bold; font-size: 14pt; line-height: 1.2;">RAJEEV GANDHI MEMORIAL</div>
            <div style="color: #C8102E; font-weight: bold; font-size: 12pt; line-height: 1.2;">COLLEGE OF ENGINEERING &amp; TECHNOLOGY</div>
            <div style="color: #0284C7; font-weight: bold; font-size: 10.5pt; line-height: 1.2;">(AUTONOMOUS)</div>
            <div style="color: #15803D; font-weight: bold; font-size: 10.5pt; line-height: 1.3;">DEPARTMENT OF COMPUTER SCIENCE &amp; ENGINEERING</div>
          </td>
          <td style="width: 16%; text-align: right; vertical-align: middle;">
            ${cseLogo ? `<img src="${cseLogo}" width="62" height="62" alt="CSE" />` : ''}
          </td>
        </tr>
      </table>
      <div style="border-top: 2pt solid #000000; border-bottom: 0.75pt solid #000000; height: 2pt; margin-top: 4pt; margin-bottom: 6pt;"></div>
    </div>
  `;

  const footerHtml = `
    <div style="mso-element: footer;" id="f1">
      <table style="width: 100%; border-collapse: collapse; border-top: 0.75pt solid #94A3B8; font-family: 'Times New Roman', Times, serif; font-size: 9pt; color: #475569;">
        <tr>
          <td style="text-align: left; padding-top: 4pt;">RGMCET (Autonomous) &bull; Dept. of CSE &bull; Faculty-Student Selection Portal</td>
          <td style="text-align: right; padding-top: 4pt; font-weight: bold; color: #000000;">HCSE</td>
        </tr>
      </table>
    </div>
  `;

  const wordHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8" />
      <title>RGMCET Student Selection List</title>
      <!--[if gte mso 9]>
      <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
      </xml>
      <![endif]-->
      <style>
        @page Section1 {
          size: 210mm 297mm;
          margin: 34mm 18mm 20mm 18mm;
          mso-header-margin: 10mm;
          mso-footer-margin: 10mm;
          mso-header: h1;
          mso-footer: f1;
        }
        div.Section1 { page: Section1; }
        body { font-family: "Times New Roman", Times, serif; color: #000000; }
        table { border-collapse: collapse; }
        tr { page-break-inside: avoid; }
      </style>
    </head>
    <body>
      <div class="Section1">
        ${sectionsHtml}
      </div>
      ${headerHtml}
      ${footerHtml}
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.doc') ? filename : `${filename}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function generateGroupedSelectionPDF({
  sections,
  filename = `RGMCET_CSE_Faculty_Student_List_${new Date().toISOString().slice(0, 10)}.pdf`
}) {
  if (!sections || !sections.length) {
    showToast('No confirmed student selections available to generate PDF.', 'warning');
    return;
  }

  if (!window.jspdf || !window.jspdf.jsPDF) {
    const win = window.open('', '_blank', 'width=950,height=720');
    if (!win) {
      showToast('Please allow pop-ups to print/save as PDF.', 'warning');
      return;
    }
    const sectionsHtml = sections.map((sec, sIdx) => `
      <div class="section" style="${sIdx > 0 ? 'page-break-before: always;' : ''}">
        <div class="hdr">
          <img src="/college_logo.jpg" alt="RGMCET">
          <div class="hdr-center">
            <div class="clg1">RAJEEV GANDHI MEMORIAL</div>
            <div class="clg2">COLLEGE OF ENGINEERING &amp; TECHNOLOGY</div>
            <div class="auto">(AUTONOMOUS)</div>
            <div class="dept">DEPARTMENT OF COMPUTER SCIENCE &amp; ENGINEERING</div>
          </div>
          <img src="/cse_logo.png" alt="CSE">
        </div>
        <div class="double-line"></div>
        <div class="meta-row">
          <span><strong>Year &amp; Semester :</strong> ${escapePdfHtml(sec.yearSemLabel)}</span>
          <span><strong>Group :</strong> ${escapePdfHtml(sec.groupLabel)}</span>
        </div>
        <div class="meta-row">
          <span><strong>Subject Name :</strong> ${escapePdfHtml(sec.subjectName)}</span>
          <span><strong>Faculty Name :</strong> ${escapePdfHtml(sec.facultyName)}</span>
        </div>
        <table>
          <thead><tr><th>S. No</th><th>Roll No</th><th>Student Name</th></tr></thead>
          <tbody>
            ${sec.students.map((st, i) => `
              <tr>
                <td style="text-align:center;">${i + 1}.</td>
                <td>${escapePdfHtml(st.reg_no)}</td>
                <td>${escapePdfHtml(st.name)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="hcse">HCSE</div>
      </div>
    `).join('');

    win.document.write(`
      <!DOCTYPE html><html><head><title>RGMCET Student List</title>
      <style>
        body { font-family: "Times New Roman", Times, serif; margin: 18px; color: #000; }
        .hdr { display: flex; align-items: center; justify-content: space-between; }
        .hdr img { height: 60px; width: 60px; object-fit: contain; }
        .hdr-center { text-align: center; flex: 1; }
        .clg1 { color: #c8102e; font-weight: 800; font-size: 16px; }
        .clg2 { color: #c8102e; font-weight: 800; font-size: 14px; }
        .auto { color: #0284c7; font-weight: 800; font-size: 12px; }
        .dept { color: #15803d; font-weight: 800; font-size: 13px; margin-top: 2px; }
        .double-line { border-top: 2px solid #000; border-bottom: 1px solid #000; height: 2px; margin: 6px 0 8px; }
        .meta-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
        th, td { border: 1px solid #000; padding: 5px 8px; }
        th { text-align: center; font-weight: bold; }
        .hcse { text-align: right; font-weight: bold; margin-top: 32px; font-size: 13px; }
      </style></head><body>${sectionsHtml}<script>window.onload=function(){window.print();};</script></body></html>
    `);
    win.document.close();
    return;
  }

  const [collegeLogo, cseLogo] = await Promise.all([
    loadImageAsDataUrl('/college_logo.jpg'),
    loadImageAsDataUrl('/cse_logo.png')
  ]);

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 20;

  const drawSectionHeader = (sec, isFirstPageOfSection) => {
    if (collegeLogo) {
      doc.addImage(collegeLogo, 'PNG', marginX, 8, 17, 17);
    }
    if (cseLogo) {
      doc.addImage(cseLogo, 'PNG', pageWidth - marginX - 17, 8, 17, 17);
    }

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(200, 16, 46);
    doc.setFontSize(12);
    doc.text('RAJEEV GANDHI MEMORIAL', pageWidth / 2, 12.5, { align: 'center' });
    doc.setFontSize(10.5);
    doc.text('COLLEGE OF ENGINEERING & TECHNOLOGY', pageWidth / 2, 17.5, { align: 'center' });

    doc.setTextColor(2, 132, 199);
    doc.setFontSize(9.5);
    doc.text('(AUTONOMOUS)', pageWidth / 2, 22, { align: 'center' });

    doc.setTextColor(21, 128, 61);
    doc.setFontSize(9.5);
    doc.text('DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING', pageWidth / 2, 26.5, { align: 'center' });

    // Double horizontal black line
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(marginX, 29, pageWidth - marginX, 29);
    doc.setLineWidth(0.2);
    doc.line(marginX, 30, pageWidth - marginX, 30);

    if (isFirstPageOfSection) {
      doc.setFont('times', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(0, 0, 0);

      doc.text(`Year & Semester : ${sec.yearSemLabel}`, marginX, 35.5);
      doc.text(`Group : ${sec.groupLabel}`, pageWidth - marginX - 28, 35.5);

      const subjText = `Subject Name     : ${sec.subjectName}`;
      const facText = `Faculty Name : ${sec.facultyName}`;
      doc.text(subjText.slice(0, 46), marginX, 42);
      doc.text(facText.slice(0, 42), pageWidth - marginX - 68, 42);
    }
  };

  for (let sIdx = 0; sIdx < sections.length; sIdx++) {
    const sec = sections[sIdx];
    if (sIdx > 0) {
      doc.addPage();
    }

    const sectionStartPage = doc.internal.getNumberOfPages();
    const tableRows = sec.students.map((st, i) => [
      `${i + 1}.`,
      st.reg_no,
      st.name
    ]);

    doc.autoTable({
      startY: 46,
      margin: { top: 33, left: marginX, right: marginX, bottom: 26 },
      head: [['S. No', 'Roll No', 'Student Name']],
      body: tableRows,
      showHead: 'firstPage',
      theme: 'grid',
      styles: {
        font: 'times',
        fontSize: 10,
        cellPadding: 2.3,
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.25,
        fillColor: [255, 255, 255]
      },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        fontSize: 10.5,
        halign: 'center',
        lineColor: [0, 0, 0],
        lineWidth: 0.25
      },
      columnStyles: {
        0: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
        1: { cellWidth: 42, halign: 'left' },
        2: { cellWidth: 'auto', halign: 'left' }
      },
      didDrawPage: (data) => {
        const currentPage = doc.internal.getNumberOfPages();
        drawSectionHeader(sec, currentPage === sectionStartPage);
      }
    });

    // Place HCSE at bottom-right of the last page of this section
    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 80;
    const hcseY = Math.min(pageHeight - 20, Math.max(finalY + 24, pageHeight - 36));
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text('HCSE', pageWidth - marginX - 4, hcseY, { align: 'right' });
  }

  doc.save(filename);
}


