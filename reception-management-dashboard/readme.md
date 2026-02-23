# Reception Management Dashboard

A web-based reception management system built with JavaScript, jQuery, Bootstrap and Object-Oriented Programming principles.

This project was developed individually as part of my first semester in Backend Development studies.  
Final grade: **B**

---

## 🎯 Project Context

The assignment was to develop a web application for a fictional company (WeDeliverTech™) that needed:

- Staff out-of-office tracking
- Delivery driver scheduling
- Late return notifications
- Real-time digital clock
- API integration for staff data
- Project planning and documentation using Jira

The project was completed over 8 weeks (part-time).

---

## 🛠 Technologies Used

- JavaScript (ES6)
- jQuery
- Bootstrap 5
- Object-Oriented Programming (OOP)
- Inheritance
- REST API integration
- CSS
- Jira (project management)

Node.js was intentionally not used due to assignment constraints.

---

## 🚀 Key Features

### Staff Dashboard
- Fetches 5 staff members from an external API
- Converts API JSON response into class objects
- Uses inheritance (`Person` → `Staff`)
- Clock In / Clock Out functionality
- Duration calculation (minutes → hours + minutes)
- Expected return time calculation
- Late return toast notifications (shown once)
- Dynamic table updates without full re-render

### Delivery Dashboard
- Manual input form with validation
- Object-based storage of deliveries
- Vehicle icons using Bootstrap Icons
- Late delivery toast notifications
- Confirmation popup before deletion
- Dynamic table rendering

### Digital Clock
- Real-time clock updating every second
- Custom formatted output: Day Month Year HH:MM:SS

---

## 🧠 Architecture & Design Choices

- Separation between data (objects) and UI rendering
- Use of ES6 classes to manage state
- `Set` used to prevent duplicate late notifications
- `setInterval` for time-based monitoring
- Event handler binding to preserve context (`this`)
- Modular structure inside a single JS file as required by assignment

---

## 📂 Project Management (Jira)

The project was planned and tracked in Jira with:

- Epics
- Sprints
- Issues
- Board tracking
- Timeline documentation

A reflection report (`Jira.pdf`) is included in this repository.

---

## 💭 Reflection

This was my first larger JavaScript project using OOP principles in a structured way.

Key learning outcomes:

- Managing application state inside class instances
- Transforming API responses into domain objects
- Handling time-based logic and late notifications
- Updating UI based on object state changes
- Structuring a project using Jira

If I were to rebuild this project today, I would:

- Split logic into separate modules/files
- Improve validation robustness
- Add automated testing
- Possibly refactor to a modern framework structure

This project represents an important milestone in my development journey.

---

## ▶️ How to Run

1. Clone the repository
2. Open `wdt_app.html` in a browser
3. Ensure internet connection (API + CDN dependencies)

---

## 👤 Author

Backend Development student (2026 graduate)# reception-management-dashboard
