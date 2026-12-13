// lib.js - data storage and validation helpers (kept separate from server.js
// so the logic is easy to read and test).
const fs = require('fs');
const path = require('path');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'appointments.json');

const SERVICES = {
  'Haircut': 200,
  'Beard Trim': 100,
  'Shave': 80,
  'Haircut + Beard': 280,
  'Hair Colour': 600,
  'Head Massage': 150
};
const BARBERS = ['Arun', 'Karthik', 'Suresh'];

// Read all appointments from the JSON file.
function loadAppointments() {
  try {
    const text = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(text || '[]');
    return Array.isArray(data) ? data : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

// Write all appointments back to the JSON file.
function saveAppointments(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

// Check user input. Returns { errors: [...], clean: {...} }.
function validateAppointment(body, existing) {
  const errors = [];
  const b = body || {};
  const clean = {
    customerName: String(b.customerName || '').trim(),
    phone: String(b.phone || '').trim(),
    service: String(b.service || '').trim(),
    barber: String(b.barber || '').trim(),
    date: String(b.date || '').trim(),
    time: String(b.time || '').trim()
  };

  if (clean.customerName.length < 2 || clean.customerName.length > 60) {
    errors.push('Customer name must be 2 to 60 characters.');
  }
  if (!/^[0-9]{10}$/.test(clean.phone)) {
    errors.push('Phone number must be exactly 10 digits.');
  }
  if (!Object.prototype.hasOwnProperty.call(SERVICES, clean.service)) {
    errors.push('Please choose a valid service.');
  }
  if (!BARBERS.includes(clean.barber)) {
    errors.push('Please choose a valid barber.');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean.date) || isNaN(Date.parse(clean.date))) {
    errors.push('Please choose a valid date.');
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clean.time)) {
    errors.push('Please choose a valid time.');
  } else if (clean.time < '09:00' || clean.time > '20:00') {
    errors.push('Shop hours are 09:00 to 20:00.');
  }

  // Prevent double booking: same barber, same date, same time.
  if (errors.length === 0) {
    const clash = (existing || []).some(a =>
      a.barber === clean.barber && a.date === clean.date && a.time === clean.time &&
      a.status !== 'Cancelled');
    if (clash) {
      errors.push(clean.barber + ' is already booked on ' + clean.date + ' at ' + clean.time + '.');
    }
  }
  return { errors, clean };
}

module.exports = { loadAppointments, saveAppointments, validateAppointment, SERVICES, BARBERS };
