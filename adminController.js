// =====================================================================
// Admin Controller - police verification, passport issuance, dashboard
// =====================================================================
const pool = require('../config/db');

// ---------------------------------------------------------------------
// POST /api/admin/verify  -> record police verification result
// ---------------------------------------------------------------------
exports.recordVerification = async (req, res) => {
  try {
    const { application_id, verification_status, remarks } = req.body;
    const verifying_officer_id = req.user.id;

    if (!['Pending', 'Cleared', 'Rejected'].includes(verification_status)) {
      return res.status(400).json({ message: 'Invalid verification status.' });
    }

    await pool.query(
      `INSERT INTO police_verifications
       (application_id, verifying_officer_id, verification_status, remarks, verified_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [application_id, verifying_officer_id, verification_status, remarks || null]
    );

    const newAppStatus = verification_status === 'Cleared'
      ? 'Police Verification Cleared'
      : verification_status === 'Rejected'
        ? 'Rejected'
        : 'Police Verification Pending';

    await pool.query(
      'UPDATE applications SET status = ? WHERE application_id = ?',
      [newAppStatus, application_id]
    );

    res.status(201).json({ message: 'Verification recorded.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while recording verification.' });
  }
};

// ---------------------------------------------------------------------
// POST /api/admin/issue  -> issue the passport for an approved application
// ---------------------------------------------------------------------
exports.issuePassport = async (req, res) => {
  try {
    const { application_id } = req.body;

    const [[application]] = await pool.query(
      'SELECT * FROM applications WHERE application_id = ?', [application_id]
    );
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    if (application.status !== 'Approved' && application.status !== 'Police Verification Cleared') {
      return res.status(400).json({ message: 'Application is not yet eligible for passport issuance.' });
    }

    const passport_number = 'P' + Date.now().toString().slice(-9);
    const issue_date = new Date();
    const expiry_date = new Date();
    expiry_date.setFullYear(issue_date.getFullYear() + 10);

    await pool.query(
      `INSERT INTO passports (application_id, passport_number, issue_date, expiry_date)
       VALUES (?, ?, ?, ?)`,
      [application_id, passport_number, issue_date, expiry_date]
    );

    await pool.query(
      `UPDATE applications SET status = 'Passport Issued' WHERE application_id = ?`,
      [application_id]
    );

    res.status(201).json({
      message: 'Passport issued successfully.',
      passport_number,
      issue_date,
      expiry_date
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while issuing passport.' });
  }
};

// ---------------------------------------------------------------------
// GET /api/admin/dashboard  -> summary counts for the admin dashboard
// ---------------------------------------------------------------------
exports.getDashboardStats = async (req, res) => {
  try {
    const [[totals]] = await pool.query('SELECT COUNT(*) AS total FROM applications');
    const [byStatus] = await pool.query(
      'SELECT status, COUNT(*) AS count FROM applications GROUP BY status'
    );
    const [[applicantCount]] = await pool.query('SELECT COUNT(*) AS total FROM applicants');
    const [[passportCount]] = await pool.query('SELECT COUNT(*) AS total FROM passports');

    res.json({
      totalApplications: totals.total,
      totalApplicants: applicantCount.total,
      totalPassportsIssued: passportCount.total,
      byStatus
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while fetching dashboard stats.' });
  }
};
