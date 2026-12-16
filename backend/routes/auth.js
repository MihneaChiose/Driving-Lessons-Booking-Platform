// backend/routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

// ===============================
// Promisify sqlite helpers
// ===============================
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this); // this.lastID, this.changes
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

// ===============================
// Validators (integrated here)
// ===============================
function isNonEmpty(v) {
  return typeof v === 'string' ? v.trim().length > 0 : v !== null && v !== undefined;
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function isValidEmail(email) {
  const e = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(e);
}

function validatePassword(pw) {
  const p = String(pw || '');
  if (p.length < 8) return 'Parola trebuie sa aiba minim 8 caractere.';
  if (!/[a-z]/.test(p)) return 'Parola trebuie sa contina cel putin o litera mica.';
  if (!/[A-Z]/.test(p)) return 'Parola trebuie sa contina cel putin o litera mare.';
  if (!/[0-9]/.test(p)) return 'Parola trebuie sa contina cel putin o cifra.';
  return null;
}

function hmToMinutes(hm) {
  if (!hm) return null;
  const m = String(hm).trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

function normalizePlate(plate) {
  return String(plate || '')
    .toUpperCase()
    .replace(/[-.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidRoPlate(plateRaw) {
  if (!plateRaw) return false;
  const p = normalizePlate(plateRaw);

  // Formate uzuale (validare "practica"):
  // B 12 ABC / B 123 ABC / B 1234 ABC
  // CJ 1 ABC / CJ 01 ABC / CJ 123 ABC / CJ 1234 ABC
  const reB = /^B\s?\d{2,4}\s?[A-Z]{3}$/;
  const re2 = /^[A-Z]{2}\s?\d{1,4}\s?[A-Z]{3}$/;
  return reB.test(p) || re2.test(p);
}

function parseWorkDays(workDays) {
  // Accepta string "1,2,3" sau array [1,2,3] sau array ["1","2"]
  if (Array.isArray(workDays)) {
    return workDays
      .map((x) => Number(x))
      .filter((n) => Number.isFinite(n))
      .map((n) => Math.trunc(n));
  }
  if (typeof workDays === 'string') {
    return workDays
      .split(',')
      .map((x) => Number(x.trim()))
      .filter((n) => Number.isFinite(n))
      .map((n) => Math.trunc(n));
  }
  return [];
}

function validateCarYearOptional(year) {
  if (year === null || year === undefined || year === '') return null; // optional
  const y = Number(year);
  if (!Number.isFinite(y) || !Number.isInteger(y)) return 'Anul masinii trebuie sa fie un numar intreg.';
  const currentYear = new Date().getFullYear();
  if (y > currentYear) return `Anul masinii nu poate fi mai mare decat ${currentYear}.`;
  if (y < 1950) return 'Anul masinii pare prea mic.';
  return null;
}

function validateRegisterPayload(body) {
  const errors = {};

  const email = normalizeEmail(body.email);
  const password = body.password;
  const role = body.role;

  // COMMON
  if (!isNonEmpty(email)) errors.email = 'Email este obligatoriu.';
  else if (!isValidEmail(email)) errors.email = 'Email invalid.';

  if (!isNonEmpty(password)) errors.password = 'Parola este obligatorie.';
  else {
    const pwErr = validatePassword(password);
    if (pwErr) errors.password = pwErr;
  }

  if (!isNonEmpty(role)) errors.role = 'Rolul este obligatoriu.';
  else if (!['student', 'instructor', 'school_admin'].includes(role)) errors.role = 'Rol invalid.';

  // ROLE SPECIFIC
  if (role === 'student') {
    if (!isNonEmpty(body.name)) errors.name = 'Numele este obligatoriu.';
  }

  if (role === 'instructor') {
    if (!isNonEmpty(body.name)) errors.name = 'Numele este obligatoriu.';
    if (!isNonEmpty(body.schoolId)) errors.schoolId = 'Selecteaza o scoala.';

    const days = parseWorkDays(body.workDays);
    // permit doar 1..7 (Luni..Duminica)
    const daysValid = days.filter((d) => d >= 1 && d <= 7);
    if (daysValid.length === 0) errors.workDays = 'Selecteaza cel putin o zi de lucru.';

    if (!isNonEmpty(body.workStart)) errors.workStart = 'Ora de start este obligatorie.';
    if (!isNonEmpty(body.workEnd)) errors.workEnd = 'Ora de end este obligatorie.';

    const s = hmToMinutes(body.workStart);
    const e = hmToMinutes(body.workEnd);
    if (isNonEmpty(body.workStart) && s === null) errors.workStart = 'Ora de start invalida.';
    if (isNonEmpty(body.workEnd) && e === null) errors.workEnd = 'Ora de end invalida.';
    if (s !== null && e !== null && s >= e) errors.workHours = 'Ora de start trebuie sa fie mai mica decat ora de end.';

    const v = body.vehicle || {};
    if (!isNonEmpty(v.model)) errors.vehicleModel = 'Modelul masinii este obligatoriu.';
    if (!isNonEmpty(v.transmission)) errors.vehicleTransmission = 'Transmisia este obligatorie.';

    // Plate: optional, dar daca exista -> validam
    if (isNonEmpty(v.plateNumber) && !isValidRoPlate(v.plateNumber)) {
      errors.vehiclePlate = 'Numar invalid (ex: B 123 ABC, CJ 01 XYZ).';
    }

    const yearErr = validateCarYearOptional(v.year);
    if (yearErr) errors.vehicleYear = yearErr;
  }

  if (role === 'school_admin') {
    const finalSchoolName = body.schoolName || body.name;
    const finalLocation = body.location;

    if (!isNonEmpty(finalSchoolName)) errors.schoolName = 'Numele scolii este obligatoriu.';
    if (!isNonEmpty(finalLocation)) errors.schoolLocation = 'Locatia scolii este obligatorie.';
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

// ===============================
// REGISTER
// ===============================
router.post('/register', async (req, res) => {
  // Validare completa (inainte de orice INSERT)
  const validationErrors = validateRegisterPayload(req.body);
  if (validationErrors) {
    return res.status(400).json({
      error: 'Validation failed',
      fields: validationErrors
    });
  }

  // payload normalizat (sa fii consistent in DB)
  const {
    role,

    // optional/role-based
    name,
    schoolId,
    workDays,
    workStart,
    workEnd,
    vehicle, // { model, transmission, plateNumber, year }

    schoolName,
    location
  } = req.body;

  const email = normalizeEmail(req.body.email);
  const password = req.body.password;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // =========================
    // 1) SCHOOL ADMIN -> schools
    // =========================
    if (role === 'school_admin') {
      const finalSchoolName = (schoolName || name || '').trim();
      const finalLocation = String(location || '').trim();

      try {
        await run(
          `INSERT INTO schools (name, email, password, location)
           VALUES (?, ?, ?, ?)`,
          [finalSchoolName, email, hashedPassword, finalLocation]
        );

        return res.status(201).json({ message: 'Scoala a fost creata cu succes!' });
      } catch (err) {
        if (String(err.message || '').includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Email deja inregistrat.' });
        }
        return res.status(500).json({ error: 'Eroare server la crearea scolii.' });
      }
    }

    // =========================
    // 2) STUDENT / INSTRUCTOR -> users (+ extra)
    // =========================
    await run('BEGIN TRANSACTION');

    const fullName = (name || '').trim();

    const userInsert = await run(
      'INSERT INTO users (email, password, role, full_name) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, role, fullName]
    );
    const userId = userInsert.lastID;

    // instructor -> schoolId + schedule + vehicle
    if (role === 'instructor') {
      // scoala exista?
      const school = await get('SELECT id FROM schools WHERE id = ?', [schoolId]);
      if (!school) {
        await run('ROLLBACK');
        return res.status(400).json({
          error: 'Validation failed',
          fields: { schoolId: 'Scoala selectata nu exista.' }
        });
      }

      // program (acum nu mai punem default-uri care pot masca erori)
      const days = parseWorkDays(workDays).filter((d) => d >= 1 && d <= 7);
      const wd = days.join(',');
      const ws = String(workStart).trim();
      const we = String(workEnd).trim();

      await run(
        `INSERT INTO school_instructors (school_id, instructor_id, work_days, work_start, work_end, is_approved)
         VALUES (?, ?, ?, ?, ?, 0)`,
        [schoolId, userId, wd, ws, we]
      );

      const v = vehicle || {};
      const transmission = isNonEmpty(v.transmission) ? String(v.transmission).trim() : null;
      const plateNumber = isNonEmpty(v.plateNumber) ? normalizePlate(v.plateNumber) : null;
      const year = isNonEmpty(v.year) ? Number(v.year) : null;

      await run(
        `INSERT INTO vehicles (instructor_id, model, transmission, plate_number, year)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, String(v.model).trim(), transmission, plateNumber, year]
      );
    }

    await run('COMMIT');
    return res.status(201).json({ message: 'Cont creat cu succes!' });
  } catch (err) {
    try {
      await run('ROLLBACK');
    } catch (e) {}

    if (String(err.message || '').includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Email deja inregistrat.' });
    }
    return res.status(500).json({ error: 'Eroare server.' });
  }
});

// ===============================
// LOGIN
// ===============================
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email si parola sunt obligatorii.' });
  }

  try {
    // 1) incearca users
    const user = await get('SELECT * FROM users WHERE email = ?', [normalizeEmail(email)]);

    if (user) {
      const ok = await bcrypt.compare(password, user.password);
      if (!ok) return res.status(401).json({ error: 'Credentiale invalide.' });

      const token = jwt.sign(
        { accountType: 'user', id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        message: 'Autentificare reusita!',
        token,
        user: { accountType: 'user', id: user.id, email: user.email, role: user.role, fullName: user.full_name }
      });
    }

    // 2) daca nu exista in users, incearca schools
    const school = await get('SELECT * FROM schools WHERE email = ?', [normalizeEmail(email)]);
    if (!school) {
      return res.status(401).json({ error: 'Credentiale invalide.' });
    }

    const okSchool = await bcrypt.compare(password, school.password);
    if (!okSchool) return res.status(401).json({ error: 'Credentiale invalide.' });

    const token = jwt.sign(
      { accountType: 'school', schoolId: school.id, email: school.email, role: 'school_admin' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      message: 'Autentificare reusita!',
      token,
      user: { accountType: 'school', schoolId: school.id, email: school.email, role: 'school_admin' }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Eroare server.' });
  }
});

module.exports = router;
