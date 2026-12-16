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
    if (payload.role !== 'student') return res.status(403).json({ error: 'Doar studentul poate crea booking' });

    req.userId = payload.id;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Token invalid sau expirat' });
  }
}

// helper overlap: [aStart,aEnd) cu [bStart,bEnd)
function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

// POST /api/bookings
router.post('/', requireStudentAuth, (req, res) => {
  const { instructorId, start_time, end_time } = req.body;
  const instId = Number(instructorId);

  if (!Number.isInteger(instId)) return res.status(400).json({ error: 'instructorId invalid' });
  if (!start_time || !end_time) return res.status(400).json({ error: 'start_time si end_time sunt obligatorii' });

  // 1) verifica instructor aprobat (safety)
  db.get(
    `SELECT is_approved FROM school_instructors WHERE instructor_id = ? LIMIT 1`,
    [instId],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Eroare server' });
      if (!row || row.is_approved !== 1) return res.status(403).json({ error: 'Instructor neaprobat' });

      // 2) verifica overlap cu bookings existente (pe interval)
      db.all(
        `SELECT start_time, end_time FROM bookings WHERE instructor_id = ?`,
        [instId],
        (err2, existing) => {
          if (err2) return res.status(500).json({ error: 'Eroare server' });

          const aStart = new Date(start_time.replace(' ', 'T') + ':00').getTime();
          const aEnd = new Date(end_time.replace(' ', 'T') + ':00').getTime();
          if (!Number.isFinite(aStart) || !Number.isFinite(aEnd) || aEnd <= aStart) {
            return res.status(400).json({ error: 'Interval invalid' });
          }

          for (const b of existing) {
            const bStart = new Date(String(b.start_time).replace(' ', 'T') + ':00').getTime();
            const bEnd = new Date(String(b.end_time).replace(' ', 'T') + ':00').getTime();
            if (overlaps(aStart, aEnd, bStart, bEnd)) {
              return res.status(409).json({ error: 'Slot indisponibil (overlap booking)' });
            }
          }

          // 3) insert
          db.run(
            `INSERT INTO bookings (instructor_id, student_id, start_time, end_time)
             VALUES (?, ?, ?, ?)`,
            [instId, req.userId, start_time, end_time],
            function (err3) {
              if (err3) {
                // UNIQUE(instructor_id, start_time)
                if (String(err3.message || '').includes('UNIQUE constraint failed')) {
                  return res.status(409).json({ error: 'Slot deja rezervat' });
                }
                return res.status(500).json({ error: 'Eroare la crearea booking-ului' });
              }
              res.status(201).json({ id: this.lastID, message: 'Booking creat' });
            }
          );
        }
      );
    }
  );
});

// DELETE /api/bookings/:id  (anuleaza booking)
router.delete('/:id', requireStudentAuth, (req, res) => {
  const bookingId = Number(req.params.id)
  if (!Number.isInteger(bookingId)) return res.status(400).json({ error: 'bookingId invalid' })

  // Optional: nu permite anularea bookingurilor din trecut
  const nowExpr = "strftime('%Y-%m-%d %H:%M', 'now')"

  // 1) verifica existenta + ca apartine studentului
  db.get(
    `SELECT id, student_id, start_time FROM bookings WHERE id = ?`,
    [bookingId],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Eroare server' })
      if (!row) return res.status(404).json({ error: 'Booking inexistent' })
      if (row.student_id !== req.userId) return res.status(403).json({ error: 'Nu poti anula acest booking' })

      // 2) sterge (si elibereaza automat slotul instructorului, fiindca dispare din tabela bookings)
      db.run(
        `DELETE FROM bookings
         WHERE id = ?
           AND student_id = ?
           AND start_time >= ${nowExpr}`,
        [bookingId, req.userId],
        function (err2) {
          if (err2) return res.status(500).json({ error: 'Eroare la anulare' })

          if (this.changes === 0) {
            // cel mai probabil a fost in trecut
            return res.status(400).json({ error: 'Booking-ul nu poate fi anulat (probabil este in trecut)' })
          }

          return res.json({ message: 'Booking anulat' })
        }
      )
    }
  )
})


module.exports = router;
