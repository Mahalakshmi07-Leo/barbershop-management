// script.js - frontend logic: talks to the Express backend using fetch()
const form = document.getElementById('booking-form');
const messageBox = document.getElementById('message');
const listBody = document.getElementById('appointment-list');
const emptyNote = document.getElementById('empty');
const searchBox = document.getElementById('search');
const statsBox = document.getElementById('stats');
const pricePreview = document.getElementById('price-preview');
const serviceSelect = document.getElementById('service');
const barberSelect = document.getElementById('barber');
const dateInput = document.getElementById('date');

let appointments = [];
let services = {};

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = 'message ' + (text ? type : '');
}

// Fill the service and barber drop-downs from the server
async function loadOptions() {
  const res = await fetch('/api/options');
  const data = await res.json();
  services = data.services;
  serviceSelect.innerHTML = '<option value="">-- Select service --</option>';
  Object.keys(services).forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name + ' (Rs. ' + services[name] + ')';
    serviceSelect.appendChild(opt);
  });
  barberSelect.innerHTML = '<option value="">-- Select barber --</option>';
  data.barbers.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    barberSelect.appendChild(opt);
  });
}

async function loadAppointments() {
  const res = await fetch('/api/appointments');
  appointments = await res.json();
  render();
}

// Build a table cell using textContent (safe against HTML injection)
function cell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

function render() {
  const q = searchBox.value.trim().toLowerCase();
  const shown = appointments.filter(a =>
    [a.customerName, a.barber, a.service, a.phone].join(' ').toLowerCase().includes(q));

  listBody.innerHTML = '';
  shown.forEach(a => {
    const tr = document.createElement('tr');
    tr.appendChild(cell(a.date));
    tr.appendChild(cell(a.time));
    tr.appendChild(cell(a.customerName));
    tr.appendChild(cell(a.phone));
    tr.appendChild(cell(a.service));
    tr.appendChild(cell(a.barber));
    tr.appendChild(cell('Rs. ' + a.price));

    const statusTd = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'badge ' + a.status;
    badge.textContent = a.status;
    statusTd.appendChild(badge);
    tr.appendChild(statusTd);

    const actionTd = document.createElement('td');
    actionTd.className = 'actions';
    if (a.status === 'Booked') {
      const doneBtn = document.createElement('button');
      doneBtn.className = 'done';
      doneBtn.textContent = 'Done';
      doneBtn.addEventListener('click', () => completeAppointment(a.id));
      actionTd.appendChild(doneBtn);
    }
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => deleteAppointment(a.id, a.customerName));
    actionTd.appendChild(delBtn);
    tr.appendChild(actionTd);

    listBody.appendChild(tr);
  });
  emptyNote.hidden = shown.length > 0;

  const booked = appointments.filter(a => a.status === 'Booked').length;
  const completed = appointments.filter(a => a.status === 'Completed').length;
  const earned = appointments.filter(a => a.status === 'Completed')
    .reduce((sum, a) => sum + a.price, 0);
  statsBox.innerHTML = '';
  [['Total', appointments.length], ['Booked', booked], ['Completed', completed],
   ['Earnings', 'Rs. ' + earned]].forEach(([label, value]) => {
    const d = document.createElement('div');
    d.className = 'stat';
    d.append(label + ': ');
    const b = document.createElement('b');
    b.textContent = value;
    d.appendChild(b);
    statsBox.appendChild(d);
  });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  showMessage('', '');
  const payload = {
    customerName: document.getElementById('customerName').value,
    phone: document.getElementById('phone').value,
    service: serviceSelect.value,
    barber: barberSelect.value,
    date: dateInput.value,
    time: document.getElementById('time').value
  };
  try {
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.errors.join(' '), 'error');
      return;
    }
    form.reset();
    pricePreview.textContent = '';
    showMessage('Appointment booked for ' + data.customerName + '.', 'success');
    loadAppointments();
  } catch (err) {
    showMessage('Could not reach the server. Is it running?', 'error');
  }
});

async function deleteAppointment(id, name) {
  if (!confirm('Delete the appointment for ' + name + '?')) return;
  await fetch('/api/appointments/' + id, { method: 'DELETE' });
  loadAppointments();
}

async function completeAppointment(id) {
  await fetch('/api/appointments/' + id + '/complete', { method: 'PUT' });
  loadAppointments();
}

serviceSelect.addEventListener('change', () => {
  const price = services[serviceSelect.value];
  pricePreview.textContent = price ? 'Price: Rs. ' + price : '';
});
searchBox.addEventListener('input', render);

// Do not allow booking dates in the past
dateInput.min = new Date().toISOString().slice(0, 10);

loadOptions().then(loadAppointments);
