# Backlog – DriveLink

This document tracks the implementation status of DriveLink and the features planned for future releases.

## MVP – Implemented (v1.0)

### User Management and Authentication

- [x] Student registration and login.
- [x] Instructor registration and login.
- [x] Driving school administrator registration and login.
- [x] Password hashing and JWT-based authentication.
- [x] Role-based access control for students, instructors, and school administrators.
- [x] Form validation for required and optional fields.

### Instructor and Driving School Management

- [x] Instructor accounts linked to driving schools.
- [x] Instructor vehicle information (model, transmission, registration number, and year).
- [x] Instructor work schedule configuration.
- [x] Instructor approval requests.
- [x] School administrator dashboard.
- [x] View, approve, reject, and remove instructors.
- [x] View instructors associated with a driving school.

### Lesson Booking System

- [x] Browse available driving schools.
- [x] View instructors associated with a driving school.
- [x] View instructor availability.
- [x] Book available driving lesson slots.
- [x] Update instructor availability after a booking is created.
- [x] Student dashboard with upcoming bookings.
- [x] Students can cancel their own bookings.
- [x] Instructor dashboard with assigned bookings.
- [x] Instructors can cancel their own future bookings.
- [x] School administrators can view bookings associated with their instructors.

### Data Management and Security

- [x] SQLite database integration.
- [x] Persistent data storage.
- [x] JWT validation and role-based endpoint protection.
- [x] Ownership checks for booking cancellation.
- [x] Database persistence verified after backend restart.

## Testing and Quality Assurance

- [x] Manual registration and login testing for all three account types.
- [x] Manual testing of instructor approval and rejection workflows.
- [x] Manual testing of booking creation, cancellation, and availability updates.
- [x] Manual verification of SQLite records and relationships.
- [x] Manual testing of access without JWT and with invalid JWT.
- [x] Manual testing of role isolation and booking ownership.
- [x] Frontend ESLint checks.
- [x] Frontend production build.

- [ ] Automated backend API test suite.
- [ ] Automated end-to-end testing of all user workflows.
- [ ] Practical multi-school isolation testing using multiple driving schools.

## Planned Features – Post-MVP (v1.1+)

### Enhanced Student and Instructor Experience

- [ ] Advanced instructor filtering by location, price, and availability.
- [ ] Instructor reviews and rating system.
- [ ] Extended instructor profiles.
- [ ] Lesson itineraries and learning progress tracking.
- [ ] Integrated chat between students and instructors.

### Notifications and Payments

- [ ] Automatic booking confirmation and cancellation notifications.
- [ ] Lesson reminders.
- [ ] Online payment integration.
- [ ] Payment history and digital receipts.

### School Administration

- [ ] Advanced school management and reporting.
- [ ] Statistics for lessons, instructor activity, and student feedback.

## Future Enhancements (v2.0+)

- [ ] Google Calendar integration.
- [ ] Online theoretical driving exam questionnaires.
- [ ] Student progress tracking and gamification.
- [ ] Additional reporting and analytics capabilities.
- [ ] Further account and data management features.

---

**Note:** Completed items represent functionality implemented and manually verified during development. Planned features are not part of the current MVP implementation.
