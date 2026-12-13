// server.js - Barbershop Management System backend (Node.js + Express)
const express = require('express');
const path = require('path');
const { loadAppointments, saveAppointments, validateAppointment, SERVICES, BARBERS } = require('./lib');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Services and barbers (used to fill the form drop-downs)
app.get('/api/options', (req, res) => {
  res.json({ services: SERVICES, barbers: BARBERS });
});

// VIEW all appointments
app.get('/api/appointments', (req, res) => {
  const list = loadAppointments();
  list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  res.json(list);
});

// ADD a new appointment
app.post('/api/appointments', (req, res) => {
  const list = loadAppointments();
  const { errors, clean } = validateAppointment(req.body, list);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  const appointment = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    ...clean,
    price: SERVICES[clean.service],
    status: 'Booked',
    createdAt: new Date().toISOString()
  };
  list.push(appointment);
  saveAppointments(list);
  res.status(201).json(appointment);
});

// MARK an appointment as completed
app.put('/api/appointments/:id/complete', (req, res) => {
  const list = loadAppointments();
  const item = list.find(a => a.id === req.params.id);
  if (!item) return res.status(404).json({ errors: ['Appointment not found.'] });
  item.status = 'Completed';
  saveAppointments(list);
  res.json(item);
});

// DELETE an appointment
app.delete('/api/appointments/:id', (req, res) => {
  const list = loadAppointments();
  const remaining = list.filter(a => a.id !== req.params.id);
  if (remaining.length === list.length) {
    return res.status(404).json({ errors: ['Appointment not found.'] });
  }
  saveAppointments(remaining);
  res.json({ message: 'Appointment deleted.' });
});

app.listen(PORT, () => {
  console.log('Barbershop Management System running at http://localhost:' + PORT);
});
