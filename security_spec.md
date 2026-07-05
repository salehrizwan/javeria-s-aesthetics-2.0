# Firestore Security Specification: Javeria's Aesthetics

This document specifies the data invariants, vulnerable payloads, and rules for validating Firestore operations.

## 1. Data Invariants
- **Public Reads**: Services, Gallery, Testimonials, and Website Configurations are publicly readable so that potential clients can view the clinical treatments.
- **Admin Writes**: Services, Gallery, Testimonials, and Website Configurations can only be written (create, update, delete) by authenticated Administrators.
- **Client Form Submissions**: Anyone can create an Appointment or a ContactMessage.
- **Private Access to Client Submissions**: Appointments and Contact Messages can only be read, updated, or deleted by authenticated Administrators.
- **Admin Verification**: Administrators are defined as users whose UID is listed in the `/admins/` collection.

## 2. The "Dirty Dozen" Payloads
The following payloads must be rejected by the Firestore rules:
1. Creating an appointment without a name.
2. Creating an appointment with a non-existent status.
3. Updating a service's fields as an anonymous user.
4. Injecting random properties into a Service document.
5. Deleting an appointment as an anonymous user.
6. Creating a testimonial as an anonymous user.
7. Attempting to make oneself an admin in the `/admins/` collection.
8. Submitting a ContactMessage with a massive message field (exceeding length limit).
9. Creating an appointment with an invalid date format.
10. Reading another client's appointment as an anonymous user.
11. Modifying the `order` field of a service to a non-numeric value.
12. Creating a gallery item with a missing image URL.

## 3. Firestore Rules Structure
The rules will implement:
- Default deny catch-all.
- Reusable type validators (e.g. `isValidId`, `incoming`, `existing`, `isSignedIn`, `isAdmin`).
- Explicit match blocks for each collection.
- Key and size check validations.
