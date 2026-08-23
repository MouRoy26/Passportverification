// =====================================================================
// Handles register / login / admin-login form submissions
// =====================================================================

function showAlert(message, type = 'error') {
  const box = document.getElementById('alertBox');
  if (!box) return;
  box.textContent = message;
  box.className = `alert ${type === 'error' ? 'alert-error' : 'alert-success'}`;
  box.style.display = 'block';
}

// ---- Register form ----------------------------------------------------
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      full_name: document.getElementById('full_name').value.trim(),
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value,
      phone: document.getElementById('phone').value.trim(),
      date_of_birth: document.getElementById('date_of_birth').value,
      gender: document.getElementById('gender').value,
      address: document.getElementById('address').value.trim(),
      city: document.getElementById('city').value.trim(),
      state: document.getElementById('state').value.trim(),
      pincode: document.getElementById('pincode').value.trim(),
      aadhaar_number: document.getElementById('aadhaar_number').value.trim()
    };

    try {
      const data = await apiRequest('/auth/register', { method: 'POST', body: payload, auth: false });
      saveSession(data.token, data.user);
      showAlert('Account created! Redirecting to your dashboard...', 'success');
      setTimeout(() => (window.location.href = 'dashboard.html'), 800);
    } catch (err) {
      showAlert(err.message);
    }
  });
}

// ---- Applicant login form ----------------------------------------------
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value
    };

    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: payload, auth: false });
      saveSession(data.token, data.user);
      window.location.href = 'dashboard.html';
    } catch (err) {
      showAlert(err.message);
    }
  });
}

// ---- Admin login form ----------------------------------------------------
const adminLoginForm = document.getElementById('adminLoginForm');
if (adminLoginForm) {
  adminLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value
    };

    try {
      const data = await apiRequest('/auth/admin/login', { method: 'POST', body: payload, auth: false });
      saveSession(data.token, data.user);
      window.location.href = 'admin-dashboard.html';
    } catch (err) {
      showAlert(err.message);
    }
  });
}
