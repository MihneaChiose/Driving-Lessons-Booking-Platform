# DriveLink – Product Features

This document describes the functionality available in DriveLink and the features planned for future releases.

## 1. User Management and Authentication

### Implemented

- Student account registration and authentication.
- Driving instructor account registration and authentication.
- Driving school administrator account registration and authentication.
- Role-based access for students, instructors, and school administrators.
- Password hashing using bcrypt.
- JWT-based authentication.
- Validation of required and optional registration fields.
- Separate account management for driving schools and regular users.

### Planned

- User profile editing.
- Profile pictures and additional personal information.
- Account recovery and password reset functionality.

## 2. Driving School and Instructor Discovery

### Implemented

- Students can browse registered driving schools.
- Students can view driving school information, including location.
- Students can view instructors associated with a driving school.
- Instructor profiles display relevant information such as name, vehicle details, and availability.
- Instructors can register with an existing driving school.
- School administrators can approve, reject, and remove instructor associations.

### Planned

- Advanced instructor search and filtering.
- Filtering by location, vehicle transmission, price, and availability.
- Sorting instructors by ratings and other criteria.
- Extended instructor profiles and professional descriptions.

## 3. Scheduling and Booking System

### Implemented

- Instructors can configure their working days and working hours.
- Students can view instructor availability.
- Available lesson slots are calculated based on instructor schedules and existing bookings.
- Students can book available driving lesson slots.
- Booking information is stored persistently in the SQLite database.
- Students can view their upcoming bookings.
- Students can cancel their own future bookings.
- Instructors can view their assigned bookings.
- Instructors can cancel their own future bookings.
- Instructor availability is updated when bookings are created or cancelled.
- School administrators can view bookings associated with their instructors.

### Planned

- Booking rescheduling.
- Booking confirmation workflows involving instructors.
- Completed lesson history.
- Lesson progress tracking.

## 4. Driving Instructor and Vehicle Management

### Implemented

- Instructor registration with vehicle information.
- Vehicle model and transmission details.
- Optional vehicle registration number and manufacturing year.
- Instructor working schedule configuration.
- Driving school approval workflow for instructors.
- School administrators can manage instructor associations.

### Planned

- Multiple vehicles per instructor.
- Detailed vehicle information and document management.
- Vehicle maintenance and availability tracking.

## 5. School Administration Dashboard

### Implemented

- Dedicated dashboard for school administrators.
- View instructors associated with the authenticated school.
- View pending instructor requests.
- Approve or reject instructor registration requests.
- Remove instructors from the school's associated instructor list.
- View bookings associated with the school's instructors.
- School-specific data access through authenticated API endpoints.

### Planned

- Student management tools.
- Advanced administrative controls.
- School activity statistics.
- Reports covering lessons and instructor activity.

## 6. Notifications and Communication

### Current Status

Automated notification services and integrated messaging are not currently implemented.

### Planned

- Booking confirmation notifications.
- Booking cancellation notifications.
- Automatic lesson reminders.
- In-app notifications.
- Communication between students and instructors.
- Integrated chat functionality.

## 7. Payments and Billing

### Current Status

Online payments and billing functionality are not currently implemented.

### Planned

- Online payments for driving lessons.
- Integration with payment providers such as Stripe or PayPal.
- Payment history.
- Digital receipts.
- Instructor payment reports.

## 8. Reviews and Ratings

### Current Status

The review and rating system is not currently implemented.

### Planned

- Students can review instructors after completed lessons.
- Instructor rating system.
- Written feedback and reviews.
- Rating-based instructor filtering.

## 9. Security and Data Protection

### Implemented

- Password hashing using bcrypt.
- JWT token validation.
- Role-based API authorization.
- Protection against unauthorized access to role-specific endpoints.
- Ownership checks when students and instructors cancel bookings.
- School-specific filtering for administrative data.
- SQLite persistent database storage.
- Data persistence verified after backend restart.

### Planned

- Automated database backups.
- Account deletion and personal data management.
- Additional privacy and data protection controls.
- Expanded automated security testing.

## 10. Analytics and Reporting

### Current Status

Advanced analytics and reporting functionality is not currently implemented.

### Planned

- Instructor activity reports.
- Driving school statistics.
- Booking and lesson statistics.
- Student learning progress reports.
- Administrative performance dashboards.

## 11. Future Enhancements

Potential improvements for future releases include:

- Google Calendar integration.
- Online theoretical driving exam questionnaires.
- Student progress tracking and gamification.
- Advanced scheduling and availability management.
- Additional integrations and reporting capabilities.

---

**Implementation Status:** This document distinguishes functionality implemented in the current MVP from planned improvements. Features listed under the Planned sections are not part of the current application unless explicitly stated otherwise.
