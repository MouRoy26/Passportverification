// =====================================================================
// Appointment Controller - schedule / view / update appointments
// =====================================================================
const pool = require('../config/db');

// ---------------------------------------------------------------------
// POST /api/appointments  -> admin schedules an appointment
// ---------------------------------------------------------------------
exports.scheduleAppointment = async (req, res) => {
  try {
    const { application_id, appointment_date, appointment_time, office_location } = req.body;

    if (!application_id || !appointment_date || !appointment_time || !office_location) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }

    await pool.query(
      `INSERT INTO appointments (application_id, appointment_date, appointment_time, office_location, status)
       VALUES (?, ?, ?, ?, 'Scheduled')`,
      [application_id, appointment_date, appointment_time, office_location]
    );

    await pool.query(
      `UPDATE applications SET status = 'Appointment Scheduled' WHERE application_id = ?`,
      [application_id]
    );

    res.status(201).json({ message: 'Appointment scheduled successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while scheduling appointment.' });
  }
};

// ---------------------------------------------------------------------
// GET /api/appointments  -> admin views all appointments
// ---------------------------------------------------------------------
exports.getAllAppointments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ap.*, a.applicant_id, ai.full_name, ai.email
       FROM appointments ap
       JOIN applications a ON a.application_id = ap.application_id
       JOIN applicants ai ON ai.applicant_id = a.applicant_id
       ORDER BY ap.appointment_date, ap.appointment_time`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while fetching appointments.' });
  }
};

// ---------------------------------------------------------------------
// PATCH /api/appointments/:id  -> admin updates appointment status
// ---------------------------------------------------------------------
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Scheduled', 'Completed', 'Missed', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    await pool.query('UPDATE appointments SET status = ? WHERE appointment_id = ?', [status, id]);
    res.json({ message: 'Appointment status updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while updating appointment.' });
  }
};
