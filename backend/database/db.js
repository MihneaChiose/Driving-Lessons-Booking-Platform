// backend/database/db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../drivelink.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Eroare la deschiderea bazei de date:', err.message);
  } else {
    console.log('✅ Conectat la SQLite:', dbPath);
  }
});

// Creează toate tabelele în ordine
db.serialize(() => {

  db.run('PRAGMA foreign_keys = ON;');

  // 1. Tabelul users
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT,
      role TEXT NOT NULL CHECK(role IN ('student', 'instructor', 'school_admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Eroare la crearea tabelului users:', err.message);
    } else {
      console.log('✅ Tabelul `users` este gata.');
    }
  });

  // 2. Tabelul schools
  db.run(`
    CREATE TABLE IF NOT EXISTS schools (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      password TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      location TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Eroare la crearea tabelului schools:', err.message);
    } else {
      console.log('✅ Tabelul `schools` este gata.');
    }
  });

  // 3. Tabelul vehicles
  db.run(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      instructor_id INTEGER NOT NULL UNIQUE,
      model TEXT NOT NULL,
      transmission TEXT CHECK(transmission IN ('manual', 'automatic')),
      plate_number TEXT,
      year INTEGER,
      FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('Eroare la crearea tabelului vehicles:', err.message);
    } else {
      console.log('✅ Tabelul `vehicles` este gata.');
    }
  });

  // 4. Tabelul school_instructors
  db.run(`
    CREATE TABLE IF NOT EXISTS school_instructors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      school_id INTEGER NOT NULL,
      instructor_id INTEGER NOT NULL,
      is_approved INTEGER NOT NULL DEFAULT 0,
      work_days TEXT NOT NULL DEFAULT '1,2,3,4,5',
      work_start TEXT NOT NULL DEFAULT '10:00',
      work_end   TEXT NOT NULL DEFAULT '18:00',
      FOREIGN KEY (school_id) REFERENCES schools(id) ON DELETE CASCADE,
      FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(instructor_id)
    )
  `, (err) => {
    if (err) {
      console.error('Eroare la crearea tabelului school_instructors:', err.message);
    } else {
      console.log('✅ Tabelul `school_instructors` este gata.');
    }
  });

  // 5. Tabelul bookings
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      instructor_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(instructor_id, start_time)
    )
  `, (err) => {
    if (err) {
      console.error('Eroare la crearea tabelului bookings:', err.message);
    } else {
      console.log('✅ Tabelul `bookings` este gata.');
    }
  });
});

module.exports = db;