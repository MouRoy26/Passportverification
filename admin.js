// =====================================================================
// Admin dashboard logic
// =====================================================================
requireAdminAuth();

const adminUser = getUser();
document.getElementById('welcomeText').textContent = `${adminUser.full_name} (officer)`;

let currentApplications = [];

// ---- Stats --------------------------------------------------------------
async function loadStats() {
  try {
    const stats = await apiRequest('/admin/dashboard');
    const grid = document.getElementById('statsGrid');
    grid.innerHTML = `
      <div class="stat-card"><div class="value">${stats.totalApplications}</div><div class="label">Total applications</div></div>
      <div class="stat-card"><div class="value">${stats.totalApplicants}</div><div class="label">Registered applicants</div></div>
      <div class="stat-card"><div class="value">${stats.totalPassportsIssued}</div><div class="label">Passports issued</div></div>
    `;
  } catch (err) {
    console.error(err);
  }
}

// ---- Applications table ---------------------------------------------------
async function loadApplications() {
  const status = document.getElementById('statusFilter').value;
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  try {
    currentApplications = await apiRequest(`/applications${query}`);
    renderApplications();
  } catch (err) {
    alert(err.message);
  }
}

function renderApplications() {
  const tbody = document.getElementById('applicationsBody');
  tbody.innerHTML = '';

  currentApplications.forEach((app) => {
    const tr = document.createElement('tr');
    const submitted = new Date(app.submitted_at).toLocaleDateString();
    tr.innerHTML = `
      <td>#${app.application_id}</td>
      <td>${app.full_name}<br><span class="small-muted">${app.email}</span></td>
      <td>${app.application_type}</td>
      <td><span class="badge ${statusBadgeClass(app.status)}">${app.status}</span></td>
      <td>${submitted}</td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="openStatusPanel(${app.application_id}, '${app.status}')">Status</button>
        <button class="btn btn-sm btn-secondary" onclick="openAppointmentPanel(${app.application_id})">Appointment</button>
        <button class="btn btn-sm btn-secondary" onclick="openVerifyPanel(${app.application_id})">Verify</button>
        <button class="btn btn-sm btn-primary" onclick="issuePassport(${app.application_id})">Issue</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById('statusFilter').addEventListener('change', loadApplications);

// ---- Action panel helpers ----------------------------------------------
function openActionPanel(title, bodyHtml) {
  document.getElementById('actionTitle').textContent = title;
  document.getElementById('actionBody').innerHTML = bodyHtml;
  document.getElementById('actionPanel').style.display = 'block';
}
function closeActionPanel() {
  document.getElementById('actionPanel').style.display = 'none';
}

// ---- Update status --------------------------------------------------------
function openStatusPanel(applicationId, current) {
  const statuses = [
    'Submitted', 'Under Review', 'Appointment Scheduled',
    'Police Verification Pending', 'Police Verification Cleared',
    'Approved', 'Rejected', 'Passport Issued'
  ];
  const options = statuses.map(s => `<option value="${s}" ${s === current ? 'selected' : ''}>${s}</option>`).join('');
  openActionPanel(`Update status for #${applicationId}`, `
    <div class="form-group">
      <label>New status</label>
      <select id="newStatus">${options}</select>
    </div>
    <div class="form-group">
      <label>Remarks (optional)</label>
      <input type="text" id="statusRemarks" placeholder="e.g. Documents verified" />
    </div>
    <button class="btn btn-primary btn-block" onclick="submitStatusUpdate(${applicationId})">Save status</button>
  `);
}

async function submitStatusUpdate(applicationId) {
  const status = document.getElementById('newStatus').value;
  const remarks = document.getElementById('statusRemarks').value;
  try {
    await apiRequest(`/applications/${applicationId}/status`, { method: 'PATCH', body: { status, remarks } });
    closeActionPanel();
    loadApplications();
    loadStats();
  } catch (err) {
    alert(err.message);
  }
}

// ---- Schedule appointment ----------------------------------------------
function openAppointmentPanel(applicationId) {
  openActionPanel(`Schedule appointment for #${applicationId}`, `
    <div class="form-group">
      <label>Date</label>
      <input type="date" id="apptDate" />
    </div>
    <div class="form-group">
      <label>Time</label>
      <input type="time" id="apptTime" />
    </div>
    <div class="form-group">
      <label>Office location</label>
      <input type="text" id="apptLocation" placeholder="Regional Passport Office, City" />
    </div>
    <button class="btn btn-primary btn-block" onclick="submitAppointment(${applicationId})">Schedule</button>
  `);
}

async function submitAppointment(applicationId) {
  const appointment_date = document.getElementById('apptDate').value;
  const appointment_time = document.getElementById('apptTime').value;
  const office_location = document.getElementById('apptLocation').value;

  if (!appointment_date || !appointment_time || !office_location) {
    alert('Please fill in date, time, and office location.');
    return;
  }

  try {
    await apiRequest('/appointments', {
      method: 'POST',
      body: { application_id: applicationId, appointment_date, appointment_time, office_location }
    });
    closeActionPanel();
    loadApplications();
  } catch (err) {
    alert(err.message);
  }
}

// ---- Police verification ---------------------------------------------------
function openVerifyPanel(applicationId) {
  openActionPanel(`Police verification for #${applicationId}`, `
    <div class="form-group">
      <label>Result</label>
      <select id="verifyStatus">
        <option value="Cleared">Cleared</option>
        <option value="Pending">Pending</option>
        <option value="Rejected">Rejected</option>
      </select>
    </div>
    <div class="form-group">
      <label>Remarks (optional)</label>
      <input type="text" id="verifyRemarks" />
    </div>
    <button class="btn btn-primary btn-block" onclick="submitVerification(${applicationId})">Save verification</button>
  `);
}

async function submitVerification(applicationId) {
  const verification_status = document.getElementById('verifyStatus').value;
  const remarks = document.getElementById('verifyRemarks').value;
  try {
    await apiRequest('/admin/verify', {
      method: 'POST',
      body: { application_id: applicationId, verification_status, remarks }
    });
    closeActionPanel();
    loadApplications();
  } catch (err) {
    alert(err.message);
  }
}

// ---- Issue passport ---------------------------------------------------
async function issuePassport(applicationId) {
  if (!confirm('Issue passport for this application?')) return;
  try {
    const data = await apiRequest('/admin/issue', { method: 'POST', body: { application_id: applicationId } });
    alert(`Passport issued! Number: ${data.passport_number}`);
    loadApplications();
    loadStats();
  } catch (err) {
    alert(err.message);
  }
}

loadStats();
loadApplications();
