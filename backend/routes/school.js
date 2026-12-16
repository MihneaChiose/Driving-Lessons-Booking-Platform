// backend/routes/school.js
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../database/db");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Middleware: autentificare scoala
 * - citeste Bearer token
 * - decode JWT
 * - ia email din token
 * - cauta schoolId in DB: schools.email -> schools.id
 * - pune req.schoolId
 */
function requireSchoolAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token)
    return res
      .status(401)
      .json({ error: "Lipseste token-ul (Authorization: Bearer ...)" });

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    // Verificam obligatoriu tipul contului si rolul
    if (payload.accountType !== "school" || payload.role !== "school_admin") {
      return res.status(403).json({
        error: "Acces permis doar scolilor.",
      });
    }

    const email = payload.email;
    if (!email)
      return res.status(401).json({ error: "Token invalid (email lipsa)." });

    db.get("SELECT id FROM schools WHERE email = ?", [email], (err, row) => {
      if (err) return res.status(500).json({ error: "Eroare server." });
      if (!row)
        return res
          .status(401)
          .json({ error: "Scoala nu exista (email invalid)." });

      req.schoolId = row.id;
      req.schoolEmail = email;
      next();
    });
  } catch (e) {
    return res.status(401).json({ error: "Token invalid sau expirat." });
  }
}

/**
 * PUBLIC: lista de scoli pentru dropdown (register instructor)
 * GET /api/school/list
 */
router.get("/list", (req, res) => {
  const query = `
    SELECT id, name, location
    FROM schools
    ORDER BY name ASC
  `;

  db.all(query, [], (err, rows) => {
    if (err)
      return res.status(500).json({ error: "Eroare la incarcarea scolilor." });
    res.json(rows);
  });
});

/**
 * PRIVATE: profil scoala logata
 * GET /api/school/me
 */
router.get("/me", requireSchoolAuth, (req, res) => {
  db.get(
    "SELECT id, name, email, location, created_at FROM schools WHERE id = ?",
    [req.schoolId],
    (err, school) => {
      if (err) return res.status(500).json({ error: "Eroare server." });
      if (!school) return res.status(404).json({ error: "Scoala negasita." });
      res.json(school);
    },
  );
});

/**
 * PRIVATE: instructorii scolii logate
 * GET /api/school/instructors
 */
router.get("/instructors", requireSchoolAuth, (req, res) => {
  const query = `
    SELECT
      u.id AS instructorId,
      u.email,
      u.full_name,
      si.is_approved,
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
    ORDER BY u.email ASC
  `;

  db.all(query, [req.schoolId], (err, rows) => {
    if (err)
      return res
        .status(500)
        .json({ error: "Eroare la incarcarea instructorilor." });
    res.json(rows);
  });
});

// PATCH /api/school/instructors/:id/approve
// Body:
// - approve: { isApproved: 1 }
// - reject:  { isApproved: 0, remove: true }  (optional: sterge cererea)
router.patch("/instructors/:id/approve", requireSchoolAuth, (req, res) => {
  const instructorId = Number(req.params.id);
  const { isApproved, remove } = req.body;

  if (!Number.isInteger(instructorId)) {
    return res.status(400).json({ error: "Instructor ID invalid" });
  }
  if (!(isApproved === 0 || isApproved === 1)) {
    return res.status(400).json({ error: "isApproved trebuie sa fie 0 sau 1" });
  }

  // reject + remove => stergem legatura (cererea)
  if (isApproved === 0 && remove === true) {
    db.run(
      `DELETE FROM school_instructors
       WHERE school_id = ? AND instructor_id = ?`,
      [req.schoolId, instructorId],
      function (err) {
        if (err) return res.status(500).json({ error: "Eroare la respingere" });
        if (this.changes === 0)
          return res.status(404).json({ error: "Cererea nu exista" });
        return res.json({ message: "Cerere respinsa" });
      },
    );
    return;
  }

  // approve sau reject fara delete
  db.run(
    `UPDATE school_instructors
     SET is_approved = ?
     WHERE school_id = ? AND instructor_id = ?`,
    [isApproved, req.schoolId, instructorId],
    function (err) {
      if (err) return res.status(500).json({ error: "Eroare la actualizare" });
      if (this.changes === 0)
        return res.status(404).json({ error: "Instructor/cereare negasita" });
      return res.json({ message: "Status actualizat" });
    },
  );
});

/**
 * NEW: Stergere instructor din scoala (cu DELETE)
 * DELETE /api/school/instructors/:id
 * Sterge legatura din school_instructors pentru scoala logata.
 * (nu sterge user-ul din users; doar il scoate din scoala)
 */
router.delete("/instructors/:id", requireSchoolAuth, (req, res) => {
  const instructorId = Number(req.params.id);

  if (!Number.isInteger(instructorId)) {
    return res.status(400).json({ error: "Instructor ID invalid" });
  }

  db.run(
    `DELETE FROM school_instructors
     WHERE school_id = ? AND instructor_id = ?`,
    [req.schoolId, instructorId],
    function (err) {
      if (err)
        return res.status(500).json({ error: "Eroare la stergere instructor" });
      if (this.changes === 0)
        return res
          .status(404)
          .json({ error: "Instructorul nu exista in scoala ta" });
      return res.json({ message: "Instructor eliminat" });
    },
  );
});

// GET /api/school/bookings
router.get("/bookings", requireSchoolAuth, (req, res) => {
  const query = `
    SELECT
      b.id,
      iu.email AS instructor_email,
      iu.full_name AS instructor_full_name,
      su.email AS student_email,
      su.full_name AS student_full_name,
      b.start_time,
      b.end_time
    FROM bookings b
    JOIN school_instructors si
      ON si.instructor_id = b.instructor_id
     AND si.school_id = ?
    JOIN users iu ON iu.id = b.instructor_id
    JOIN users su ON su.id = b.student_id
    ORDER BY b.start_time ASC
  `;

  db.all(query, [req.schoolId], (err, rows) => {
    if (err)
      return res.status(500).json({ error: "Eroare la incarcarea bookings" });
    res.json(rows);
  });
});

module.exports = router;
