const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

function requireInstructorAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Lipseste token-ul' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.accountType !== 'user') return res.status(403).json({ error: 'Acces permis doar userilor' });
    if (payload.role !== 'instructor') return res.status(403).json({ error: 'Acces permis doar instructorilor' });

    req.userId = payload.id;
    req.userEmail = payload.email;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Token invalid sau expirat' });
  }
}

// GET /api/instructor/me
router.get('/me', requireInstructorAuth, (req, res) => {
  const q = `
    SELECT
      u.full_name AS instructor_name,
      u.email     AS instructor_email,

      si.is_approved,
      si.school_id,
      s.name AS school_name,

      si.work_days,
      si.work_start,
      si.work_end,

      v.model        AS vehicle_model,
      v.transmission AS vehicle_transmission,
      v.plate_number AS vehicle_plate_number,
      v.year         AS vehicle_year
    FROM users u
    LEFT JOIN school_instructors si ON si.instructor_id = u.id
    LEFT JOIN schools s ON s.id = si.school_id
    LEFT JOIN vehicles v ON v.instructor_id = u.id
    WHERE u.id = ?
    LIMIT 1
  `;

  db.get(q, [req.userId], (err, row) => {
    if (err) return res.status(500).json({ error: 'Eroare server' });

    // daca nu exista inca in school_instructors, row poate avea campurile si.* null
    if (!row) return res.status(404).json({ error: 'Instructor inexistent' });

    res.json({
      instructor_name: row.instructor_name,
      instructor_email: row.instructor_email,

      is_approved: row.is_approved ?? 0,
      school_id: row.school_id ?? null,
      school_name: row.school_name ?? null,

      work_days: row.work_days ?? '1,2,3,4,5',
      work_start: row.work_start ?? '10:00',
      work_end: row.work_end ?? '18:00',

      vehicle_model: row.vehicle_model ?? null,
      vehicle_transmission: row.vehicle_transmission ?? null,
      vehicle_plate_number: row.vehicle_plate_number ?? null,
      vehicle_year: row.vehicle_year ?? null
    });
  });
});

// GET /api/instructor/bookings
router.get('/bookings', requireInstructorAuth, (req, res) => {
  const q = `
    SELECT
      b.id,
      su.full_name AS student_name,
      su.email AS student_email,
      b.start_time,
      b.end_time
    FROM bookings b
    JOIN users su ON su.id = b.student_id
    WHERE b.instructor_id = ?
    ORDER BY b.start_time ASC
  `;
  db.all(q, [req.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Eroare la incarcarea bookings' });
    res.json(rows);
  });
});

// DELETE /api/instructor/bookings/:id
router.delete('/bookings/:id', requireInstructorAuth, (req, res) => {
  const bookingId = Number(req.params.id)
  if (!Number.isInteger(bookingId)) return res.status(400).json({ error: 'bookingId invalid' })

  const nowExpr = "strftime('%Y-%m-%d %H:%M', 'now')"

  // Sterge doar booking-ul instructorului curent si doar daca e in viitor
  db.run(
    `DELETE FROM bookings
     WHERE id = ?
       AND instructor_id = ?
       AND start_time >= ${nowExpr}`,
    [bookingId, req.userId],
    function (err) {
      if (err) return res.status(500).json({ error: 'Eroare la stergere' })
      if (this.changes === 0) {
        return res.status(400).json({ error: 'Booking-ul nu poate fi eliminat (probabil este in trecut sau nu iti apartine)' })
      }
      return res.json({ message: 'Booking eliminat' })
    }
  )
});

module.exports = router;
