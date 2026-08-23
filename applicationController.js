// =====================================================================
// Application Controller - submit / view / track passport applications
// =====================================================================
const pool = require('../config/db');

// ---------------------------------------------------------------------
// POST /api/applications  -> applicant submits a new application
// ---------------------------------------------------------------------
exports.submitApplication = async (req, res) => {
  try {
    const applicant_id = req.user.id;
    const { application_type, passport_type } = req.body;

    const [result] = await pool.query(
      `INSERT INTO applications (applicant_id, application_type, passport_type, status)
       VALUES (?, ?, ?, 'Submitted')`,
      [applicant_id, application_type || 'Fresh', passport_type || 'Normal']
    );

    res.status(201).json({
      message: 'Application submitted successfully.',
      application_id: result.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while submitting application.' });
  }
};

// ---------------------------------------------------------------------
// GET /api/applications/mine  -> applicant views their own applications
// ---------------------------------------------------------------------
exports.getMyApplications = async (req, res) => {
  try {
    const applicant_id = req.user.id;
    const [rows] = await pool.query(
      `SELECT a.*, ap.appointment_date, ap.appointment_time, ap.office_location, ap.status AS appointment_status,
              p.passport_number, p.issue_date, p.expiry_date
       FROM applications a
       LEFT JOIN appointments ap ON ap.application_id = a.application_id
       LEFT JOIN passports p ON p.application_id = a.application_id
       WHERE a.applicant_id = ?
       ORDER BY a.submitted_at DESC`,
      [applicant_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while fetching applications.' });
  }
};

// ---------------------------------------------------------------------
// GET /api/applications  -> admin views all applications (with filters)
// ---------------------------------------------------------------------
exports.getAllApplications = async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT a.*, ap_info.full_name, ap_info.email, ap_info.phone
      FROM applications a
      JOIN applicants ap_info ON ap_info.applicant_id = a.applicant_id
    `;
    const params = [];
    if (status) {
      query += ' WHERE a.status = ?';
      params.push(status);
    }
    query += ' ORDER BY a.submitted_at DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while fetching applications.' });
  }
};

// ---------------------------------------------------------------------
// GET /api/applications/:id  -> single application detail
// ---------------------------------------------------------------------
exports.getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT a.*, ap_info.full_name, ap_info.email, ap_info.phone, ap_info.address, ap_info.city, ap_info.state
       FROM applications a
       JOIN applicants ap_info ON ap_info.applicant_id = a.applicant_id
       WHERE a.application_id = ?`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while fetching application.' });
  }
};

// ---------------------------------------------------------------------
// PATCH /api/applications/:id/status  -> admin updates application status
// ---------------------------------------------------------------------
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    const validStatuses = [
      'Submitted', 'Under Review', 'Appointment Scheduled',
      'Police Verification Pending', 'Police Verification Cleared',
      'Approved', 'Rejected', 'Passport Issued'
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    await pool.query(
      'UPDATE applications SET status = ?, remarks = ? WHERE application_id = ?',
      [status, remarks || null, id]
    );

    res.json({ message: 'Application status updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while updating status.' });
  }
};
