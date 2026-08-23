// =====================================================================
// New application submission logic
// =====================================================================
requireApplicantAuth();

const applyForm = document.getElementById('applyForm');
applyForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    application_type: document.getElementById('application_type').value,
    passport_type: document.getElementById('passport_type').value
  };

  try {
    await apiRequest('/applications', { method: 'POST', body: payload });
    const box = document.getElementById('alertBox');
    box.textContent = 'Application submitted successfully! Redirecting...';
    box.className = 'alert alert-success';
    box.style.display = 'block';
    setTimeout(() => (window.location.href = 'dashboard.html'), 900);
  } catch (err) {
    const box = document.getElementById('alertBox');
    box.textContent = err.message;
    box.className = 'alert alert-error';
    box.style.display = 'block';
  }
});
