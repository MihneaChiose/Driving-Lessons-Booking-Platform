const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

function requireStudentAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Lipseste token-ul' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.accountType !== 'user') return res.status(403).json({ error: 'Acces permis doar userilor' });
    if (payload.role !== 'student') return res.status(403).json({ error: 'Acces permis doar studentilor' });

    req.userId = payload.id;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Token invalid sau expirat' });
  }
}

// GET /api/student/bookings/upcoming
// Returneaza bookingurile viitoare ale studentului logat (cu scoala + instructor)
router.get('/bookings/upcoming', requireStudentAuth, (req, res) => {
  const now = "strftime('%Y-%m-%d %H:%M', 'now')";
  const q = `
    SELECT
      b.id,
      b.start_time,
      b.end_time,
      iu.full_name AS instructor_name,
      s.id AS school_id,
      s.name AS school_name,
      s.location AS school_location
    FROM bookings b
    JOIN users iu ON iu.id = b.instructor_id
    JOIN school_instructors si ON si.instructor_id = b.instructor_id
    JOIN schools s ON s.id = si.school_id
    WHERE b.student_id = ?
      AND b.start_time >= ${now}
    ORDER BY b.start_time ASC
  `;

  db.all(q, [req.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Eroare la incarcarea bookingurilor' });
    res.json(rows);
  });
});

// GET /api/student/schools/:schoolId/instructors
router.get('/schools/:schoolId/instructors', (req, res) => {
  const schoolId = Number(req.params.schoolId);
  if (!Number.isInteger(schoolId)) return res.status(400).json({ error: 'schoolId invalid' });

  const q = `
    SELECT
      u.id AS instructorId,
      u.full_name AS full_name,
      u.email,
      si.work_days,
      si.work_start,
      si.work_end,
      v.model AS vehicle_model,
      v.transmission AS vehicle_transmission,
      v.plate_number AS vehicle_plate_number,
      v.year AS vehicle_year
    FROM school_instructors si
    JOIN users u ON u.id = si.instructor_id
    LEFT JOIN vehicles v ON v.instructor_id = u.id
    WHERE si.school_id = ?
      AND si.is_approved = 1
    ORDER BY u.email ASC
  `;

  db.all(q, [schoolId], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Eroare la incarcarea instructorilor' });
    res.json(rows);
  });
});

// OPTIONAL: GET /api/student/instructors/:id/bookings?date=YYYY-MM-DD
router.get('/instructors/:id/bookings', (req, res) => {
  const instructorId = Number(req.params.id);
  const date = String(req.query.date || '');

  if (!Number.isInteger(instructorId)) return res.status(400).json({ error: 'instructorId invalid' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.status(400).json({ error: 'date invalid (YYYY-MM-DD)' });

  const startDay = `${date} 00:00`;
  const endDay = `${date} 23:59`;

  const q = `
    SELECT start_time, end_time
    FROM bookings
    WHERE instructor_id = ?
      AND start_time BETWEEN ? AND ?
    ORDER BY start_time ASC
  `;

  db.all(q, [instructorId, startDay, endDay], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Eroare la incarcarea bookings' });
    res.json(rows);
  });
});

module.exports = router;
