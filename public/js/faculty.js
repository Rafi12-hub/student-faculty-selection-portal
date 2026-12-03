/**
 * Faculty–Student Selection Portal (FSSP)
 * Faculty Portal Engine: Live Student Selections & Roster Export
 */

const FACULTY_STATE = {
  mappings: [],
  selections: [],
  stats: {
    total_mappings: 0,
    total_capacity: 0,
    total_allocated: 0,
    total_remaining: 0,
    occupancy_pct: 0
  },
  filterMappingId: 'ALL',
  filterGroup: 'ALL',
  searchTerm: '',
  livePolling: true
};

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatGroupLabel(grp) {
  if (grp === 'Group 1') return 'Group 1 (Group A)';
  if (grp === 'Group 2') return 'Group 2 (Group B)';
  return grp || 'ALL';
}

async function initFacultyPortal() {
  const faculty = STATE.faculty;
  if (faculty) {
    const nameEl = document.getElementById('fac-disp-name');
    const codeEl = document.getElementById('fac-disp-code');
    const desigEl = document.getElementById('fac-disp-designation');
    const qualEl = document.getElementById('fac-disp-qualification');
    const specEl = document.getElementById('fac-disp-specialization');

    if (nameEl) nameEl.textContent = faculty.name || '';
    if (codeEl) codeEl.textContent = faculty.faculty_code || '';
    if (desigEl) desigEl.textContent = faculty.designation || '';
    if (qualEl) qualEl.textContent = faculty.qualification || '';
    if (specEl) specEl.textContent = faculty.specialization || '';
  }

  FACULTY_STATE.filterMappingId = 'ALL';
  FACULTY_STATE.filterGroup = 'ALL';
  FACULTY_STATE.searchTerm = '';
  FACULTY_STATE.livePolling = true;

  const searchInput = document.getElementById('fac-search-input');
  if (searchInput) searchInput.value = '';
  const groupSelect = document.getElementById('fac-filter-group');
  if (groupSelect) groupSelect.value = 'ALL';

  updateFacultyLiveToggleButton();

  await refreshFacultyLiveSelections(false);

  if (STATE.facultyLiveInterval) {
    clearInterval(STATE.facultyLiveInterval);
  }
  STATE.facultyLiveInterval = setInterval(() => {
    if (FACULTY_STATE.livePolling && STATE.user && STATE.user.role === 'FACULTY') {
      refreshFacultyLiveSelections(false);
    }
  }, 3500);
}

async function refreshFacultyLiveSelections(showFeedback = false) {
  try {
    const params = new URLSearchParams();
    if (FACULTY_STATE.filterMappingId && FACULTY_STATE.filterMappingId !== 'ALL') {
      params.set('mapping_id', FACULTY_STATE.filterMappingId);
    }
    if (FACULTY_STATE.filterGroup && FACULTY_STATE.filterGroup !== 'ALL') {
      params.set('target_group', FACULTY_STATE.filterGroup);
    }
    if (FACULTY_STATE.searchTerm) {
      params.set('search', FACULTY_STATE.searchTerm);
    }

    const queryString = params.toString();
    const url = `/api/faculty-portal/live-selections${queryString ? `?${queryString}` : ''}`;
    const res = await api.get(url);

    if (!res || !res.success) return;

    FACULTY_STATE.mappings = res.mappings || [];
    FACULTY_STATE.selections = res.selections || [];
    FACULTY_STATE.stats = res.stats || FACULTY_STATE.stats;

    populateFacultyMappingFilter();
    renderFacultyKPIs();
    renderFacultyMappings();
    renderFacultySelectionsTable();

    const updatedEl = document.getElementById('fac-last-updated');
    if (updatedEl) {
      updatedEl.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
    }

    if (showFeedback) {
      showToast('Live student selections refreshed.', 'success');
    }
  } catch (err) {
    console.error('Failed to refresh faculty live selections:', err);
    if (showFeedback) {
      showToast(err.message || 'Failed to refresh live selections.', 'error');
    }
  }
}

function populateFacultyMappingFilter() {
  const select = document.getElementById('fac-filter-mapping');
  if (!select) return;

  const currentVal = FACULTY_STATE.filterMappingId;
  const options = ['<option value="ALL">All Assigned Subjects</option>'];

  FACULTY_STATE.mappings.forEach(m => {
    const label = `${escapeHtml(m.subject_code)} - ${escapeHtml(m.subject_name)} (${escapeHtml(formatGroupLabel(m.target_group))})`;
    options.push(`<option value="${m.mapping_id}">${label}</option>`);
  });

  select.innerHTML = options.join('');
  select.value = currentVal;
}

function renderFacultyKPIs() {
  const container = document.getElementById('fac-kpi-cards');
  if (!container) return;

  const s = FACULTY_STATE.stats;
  container.innerHTML = `
    <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Courses</span>
        <span class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
          <i class="fa-solid fa-book-open"></i>
        </span>
      </div>
      <div class="text-2xl font-black text-slate-900 mt-2">${s.total_mappings}</div>
      <div class="text-[11px] text-slate-400 mt-0.5">Active subject-cohort allocations</div>
    </div>

    <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Capacity</span>
        <span class="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm">
          <i class="fa-solid fa-chair"></i>
        </span>
      </div>
      <div class="text-2xl font-black text-slate-900 mt-2">${s.total_capacity}</div>
      <div class="text-[11px] text-slate-400 mt-0.5">Total seats across your courses</div>
    </div>

    <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Selected Students</span>
        <span class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
          <i class="fa-solid fa-user-check"></i>
        </span>
      </div>
      <div class="text-2xl font-black text-emerald-600 mt-2">${s.total_allocated}</div>
      <div class="text-[11px] text-slate-400 mt-0.5">${s.occupancy_pct}% overall fill rate</div>
    </div>

    <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Remaining Seats</span>
        <span class="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm">
          <i class="fa-solid fa-hourglass-half"></i>
        </span>
      </div>
      <div class="text-2xl font-black text-amber-600 mt-2">${s.total_remaining}</div>
      <div class="text-[11px] text-slate-400 mt-0.5">Open seats available</div>
    </div>
  `;
}

function renderFacultyMappings() {
  const container = document.getElementById('fac-mappings-grid');
  if (!container) return;

  if (!FACULTY_STATE.mappings.length) {
    container.innerHTML = `
      <div class="col-span-full py-8 text-center text-slate-400 text-sm">
        <i class="fa-solid fa-folder-open text-2xl mb-2 block"></i>
        No subject mappings are currently assigned to your profile.
      </div>
    `;
    return;
  }

  container.innerHTML = FACULTY_STATE.mappings.map(m => {
    const isSelected = String(FACULTY_STATE.filterMappingId) === String(m.mapping_id);
    const pct = m.occupancy_pct || 0;
    const barColor = pct >= 100 ? 'bg-rose-500' : (pct > 40 ? 'bg-amber-500' : 'bg-emerald-500');
    const badgeClass = pct >= 100
      ? 'bg-rose-100 text-rose-700'
      : (pct > 40 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700');

    return `
      <div onclick="selectFacultyMappingFilter('${m.mapping_id}')" class="cursor-pointer rounded-2xl border p-4 transition-all ${isSelected ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20' : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'}">
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold mono-font bg-slate-100 text-slate-700">${escapeHtml(m.subject_code)}</span>
            <span class="inline-block ml-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700">${escapeHtml(formatGroupLabel(m.target_group))}</span>
            <h4 class="text-sm font-bold text-slate-900 mt-1.5 leading-snug">${escapeHtml(m.subject_name)}</h4>
            <p class="text-[11px] text-slate-500 mt-0.5">Year ${m.academic_year} &bull; Semester ${m.semester}</p>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeClass}">${pct}%</span>
        </div>

        <div class="mt-3">
          <div class="flex items-center justify-between text-xs mb-1">
            <span class="text-slate-600 font-medium">${m.allocated_seats} / ${m.capacity} students</span>
            <span class="text-slate-400">${m.available_seats} left</span>
          </div>
          <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full ${barColor} transition-all duration-300" style="width: ${Math.min(100, pct)}%"></div>
          </div>
        </div>

        <div class="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <span class="text-[11px] font-medium ${isSelected ? 'text-blue-600' : 'text-slate-400'}">
            ${isSelected ? '<i class="fa-solid fa-filter mr-1"></i>Filtered' : 'Click to filter'}
          </span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="event.stopPropagation(); exportFacultyStudentsCSV('${m.mapping_id}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold flex items-center gap-1 transition-colors">
              <i class="fa-solid fa-file-csv"></i>
              <span>CSV</span>
            </button>
            <button type="button" onclick="event.stopPropagation(); exportFacultyStudentsWord('${m.mapping_id}')" class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold flex items-center gap-1 transition-colors">
              <i class="fa-solid fa-file-word"></i>
              <span>Word</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderFacultySelectionsTable() {
  const container = document.getElementById('fac-selections-table');
  const countBadge = document.getElementById('fac-live-count-badge');
  if (!container) return;

  const rows = FACULTY_STATE.selections;
  if (countBadge) {
    countBadge.textContent = rows.length;
  }

  if (!rows.length) {
    container.innerHTML = `
      <div class="py-12 px-4 text-center text-slate-400">
        <i class="fa-solid fa-users-slash text-3xl mb-2 block"></i>
        <p class="text-sm font-medium text-slate-600">No confirmed student selections match the current filter.</p>
        <p class="text-xs text-slate-400 mt-1">New student selections will appear here automatically in real time.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <table class="w-full text-left border-collapse">
      <thead>
        <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <th class="py-3 px-4">Sl. No</th>
          <th class="py-3 px-4">Reg. Number</th>
          <th class="py-3 px-4">Student Name</th>
          <th class="py-3 px-4">Year / Cohort</th>
          <th class="py-3 px-4">Subject</th>
          <th class="py-3 px-4">Selected At</th>
          <th class="py-3 px-4 text-right">Status</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 text-xs">
        ${rows.map((r, idx) => `
          <tr class="hover:bg-slate-50/80 transition-colors">
            <td class="py-3 px-4 text-slate-400 font-medium">${idx + 1}</td>
            <td class="py-3 px-4 font-bold text-slate-900 mono-font">${escapeHtml(r.reg_no)}</td>
            <td class="py-3 px-4">
              <div class="font-semibold text-slate-900">${escapeHtml(r.student_name)}</div>
              <div class="text-[11px] text-slate-400">${escapeHtml(r.student_email || `${r.reg_no.toLowerCase()}@rgmcet.edu.in`)}</div>
            </td>
            <td class="py-3 px-4">
              <span class="text-slate-700 font-medium">Yr ${r.academic_year} / Sem ${r.semester}</span>
              <div class="text-[11px] text-indigo-600 font-semibold">${escapeHtml(formatGroupLabel(r.cohort_group))}</div>
            </td>
            <td class="py-3 px-4">
              <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold mono-font text-[11px]">${escapeHtml(r.subject_code)}</span>
              <div class="text-[11px] text-slate-600 mt-0.5">${escapeHtml(r.subject_name)}</div>
            </td>
            <td class="py-3 px-4 text-slate-500 whitespace-nowrap">${new Date(r.reserved_at).toLocaleString()}</td>
            <td class="py-3 px-4 text-right">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                ${escapeHtml(r.status)}
              </span>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function selectFacultyMappingFilter(mappingId) {
  FACULTY_STATE.filterMappingId = String(FACULTY_STATE.filterMappingId) === String(mappingId) ? 'ALL' : String(mappingId);
  const select = document.getElementById('fac-filter-mapping');
  if (select) select.value = FACULTY_STATE.filterMappingId;
  refreshFacultyLiveSelections(false);
}

function resetFacultyFilters() {
  FACULTY_STATE.filterMappingId = 'ALL';
  FACULTY_STATE.filterGroup = 'ALL';
  FACULTY_STATE.searchTerm = '';

  const selectMap = document.getElementById('fac-filter-mapping');
  if (selectMap) selectMap.value = 'ALL';
  const selectGrp = document.getElementById('fac-filter-group');
  if (selectGrp) selectGrp.value = 'ALL';
  const searchInput = document.getElementById('fac-search-input');
  if (searchInput) searchInput.value = '';

  refreshFacultyLiveSelections(false);
}

function onFacultyFilterChange() {
  const selectMap = document.getElementById('fac-filter-mapping');
  const selectGrp = document.getElementById('fac-filter-group');
  FACULTY_STATE.filterMappingId = selectMap ? selectMap.value : 'ALL';
  FACULTY_STATE.filterGroup = selectGrp ? selectGrp.value : 'ALL';
  refreshFacultyLiveSelections(false);
}

let facultySearchDebounce = null;
function onFacultySearchInput(e) {
  FACULTY_STATE.searchTerm = (e.target.value || '').trim();
  clearTimeout(facultySearchDebounce);
  facultySearchDebounce = setTimeout(() => {
    refreshFacultyLiveSelections(false);
  }, 200);
}

function updateFacultyLiveToggleButton() {
  const btn = document.getElementById('fac-live-toggle-btn');
  if (!btn) return;
  if (FACULTY_STATE.livePolling) {
    btn.className = 'px-3 py-2 rounded-xl text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center gap-1.5 transition-colors';
    btn.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span><span>Live: ON</span>`;
  } else {
    btn.className = 'px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center gap-1.5 transition-colors';
    btn.innerHTML = `<span class="w-2 h-2 rounded-full bg-slate-400"></span><span>Live: PAUSED</span>`;
  }
}

function toggleFacultyLivePolling() {
  FACULTY_STATE.livePolling = !FACULTY_STATE.livePolling;
  updateFacultyLiveToggleButton();
  if (FACULTY_STATE.livePolling) {
    refreshFacultyLiveSelections(false);
  }
}

function exportFacultyStudentsCSV(overrideMappingId = null) {
  if (!STATE.token) {
    showToast('Session expired. Please sign in again.', 'warning');
    return;
  }

  const params = new URLSearchParams();
  const mappingId = overrideMappingId || FACULTY_STATE.filterMappingId;
  if (mappingId && mappingId !== 'ALL') {
    params.set('mapping_id', mappingId);
  }
  if (!overrideMappingId && FACULTY_STATE.filterGroup && FACULTY_STATE.filterGroup !== 'ALL') {
    params.set('target_group', FACULTY_STATE.filterGroup);
  }
  if (!overrideMappingId && FACULTY_STATE.searchTerm) {
    params.set('search', FACULTY_STATE.searchTerm);
  }
  params.set('token', STATE.token);

  window.location.href = `/api/faculty-portal/export-students?${params.toString()}`;
  showToast('Exporting your student list to CSV...', 'success');
}

async function exportFacultyStudentsWord(overrideMappingId = null) {
  if (!STATE.token) {
    showToast('Session expired. Please sign in again.', 'warning');
    return;
  }

  try {
    showToast('Generating Word student list...', 'info');

    const params = new URLSearchParams();
    const mappingId = overrideMappingId || FACULTY_STATE.filterMappingId;
    if (mappingId && mappingId !== 'ALL') {
      params.set('mapping_id', mappingId);
    }
    if (!overrideMappingId && FACULTY_STATE.filterGroup && FACULTY_STATE.filterGroup !== 'ALL') {
      params.set('target_group', FACULTY_STATE.filterGroup);
    }
    if (!overrideMappingId && FACULTY_STATE.searchTerm) {
      params.set('search', FACULTY_STATE.searchTerm);
    }

    const qs = params.toString();
    const res = await api.get(`/api/faculty-portal/live-selections${qs ? `?${qs}` : ''}`);
    const records = res && res.selections ? [...res.selections] : [];

    const faculty = STATE.faculty || {};
    const enrichedRecords = records.map(r => ({
      ...r,
      faculty_code: faculty.faculty_code || r.faculty_code,
      faculty_name: faculty.name || r.faculty_name
    }));

    const sections = buildGroupedSelectionSections(enrichedRecords);
    const safeCode = (faculty.faculty_code || 'FACULTY').replace(/[^A-Za-z0-9_-]/g, '_');
    const datePart = new Date().toISOString().slice(0, 10);

    await generateGroupedSelectionWord({
      sections,
      filename: `RGMCET_${safeCode}_Students_${datePart}.doc`
    });

    if (sections.length > 0) {
      showToast('Word document downloaded successfully.', 'success');
    }
  } catch (err) {
    console.error('Word export error:', err);
    showToast(err.message || 'Failed to generate Word document.', 'error');
  }
}

