# Barbershop Management System

A simple full-stack web application to book and manage barbershop appointments.
Built as the Full Stack Development internship project for DAKH EDU SOLUTIONS.

## Features
- Book an appointment (customer name, phone, service, barber, date, time)
- View all appointments, sorted by date and time
- Delete an appointment
- Mark an appointment as Completed (extra feature)
- Input validation on frontend and backend (name, 10-digit phone, shop hours 09:00-20:00)
- Double-booking prevention (same barber, same date and time)
- Search box and summary (total, booked, completed, earnings)
- Data stored permanently in a local JSON file (`appointments.json`) - no database needed

## Technologies
HTML, CSS, JavaScript (frontend) | Node.js, Express.js (backend) | JSON file storage | VS Code

## Folder Structure
```
barbershop-management/
├── server.js          Express server and API endpoints
├── lib.js             Storage and validation helper functions
├── package.json
├── appointments.json  Saved appointments
├── public/
│   ├── index.html     Page layout and booking form
│   ├── style.css      Styling
│   └── script.js      Frontend logic (fetch calls to the API)
└── README.md
```

## How to Run
1. Install Node.js from https://nodejs.org/
2. Open this folder in VS Code, then open the terminal (Terminal > New Terminal)
3. Run:
```
npm install
node server.js
```
4. Open http://localhost:3000 in your browser.

## API Endpoints
| Method | URL | Purpose |
|--------|-----|---------|
| GET | /api/options | List of services and barbers |
| GET | /api/appointments | View all appointments |
| POST | /api/appointments | Add a new appointment |
| PUT | /api/appointments/:id/complete | Mark as completed |
| DELETE | /api/appointments/:id | Delete an appointment |

## Notes
- Use sample (fake) customer details only.
- To add or rename services and barbers, edit `SERVICES` and `BARBERS` in `lib.js`.
- To use another port: `PORT=4000 node server.js` (Windows PowerShell: `$env:PORT=4000; node server.js`)
