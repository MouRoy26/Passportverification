// =====================================================================
// Applicant dashboard logic
// =====================================================================
requireApplicantAuth();

const user = getUser();
document.getElementById('welcomeText').textContent = `Hi, ${user.full_name}`;

async function loadApplications() {
  try {
    const applications = await apiRequest('/applications/mine');
    const tbody = document.getElementById('applicationsBody');
    const emptyState = document.getElementById('emptyState');
    const wrap = document.getElementById('applicationsWrap');

    if (applications.length === 0) {
      emptyState.style.display = 'block';
      wrap.style.display = 'none';
      return;
    }

    emptyState.style.display = 'none';
    wrap.style.display = 'block';
    tbody.innerHTML = '';

    applications.forEach((app) => {
      const tr = document.createElement('tr');
      const appointment = app.appointment_date
        ? `${new Date(app.appointment_date).toLocaleDateString()} @ ${app.appointment_time || ''}`
        : '—';
      const passportNo = app.passport_number || '—';
      const submitted = new Date(app.submitted_at).toLocaleDateString();

      tr.innerHTML = `
        <td>#${app.application_id}</td>
        <td>${app.application_type}</td>
        <td><span class="badge ${statusBadgeClass(app.status)}">${app.status}</span></td>
        <td>${appointment}</td>
        <td>${passportNo}</td>
        <td>${submitted}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    alert(err.message);
  }
}

loadApplications();
