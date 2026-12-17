# TrustOnServices Admin

TrustOnServices is a centralized home services management platform for administrators, managers, and employees. It brings customer enquiries, service bookings, complaint investigation, staff activity, and service operations into one workspace.

## Admin workspace

The dashboard and navigation cover the operational areas. Bookings and Complaints are separate pages grouped under **Workspace**.

| Page | What it manages |
| --- | --- |
| Dashboard | Business performance, revenue, leads, bookings, jobs, and complaints |
| Customer Management | Customer profiles, contact details, and service history |
| Service Management | Service categories, offerings, prices, and packages |
| Booking Management | Customer requests, appointments, schedules, and cancellations |
| Employee Management | Employees, managers, teams, availability, and performance |
| Complaint Management | Customer complaints, investigations, escalations, and resolutions |
| Review & Feedback | Ratings, reviews, and customer satisfaction |
| Payment & Finance | Payments, invoices, refunds, and outstanding balances |
| Reports & Analytics | Sales, revenue, employee, job, and customer performance |
| Administration & Settings | Users, roles, permissions, locations, and business settings |

## Project structure

For the current implementation status, user flows, persistence boundaries, and next steps, see [PROJECT_FLOW.md](PROJECT_FLOW.md).

- `src/shared/components` contains reusable visual building blocks such as buttons, icons, panels, badges, metrics, avatars, and data tables.
- `src/Layout` contains the responsive admin shell, header, and sidebar navigation.
- `src/contexts` contains app-wide page and navigation state.
- `src/services` contains shared admin data and module definitions. The current records are sample data for the interface.
- `src/features` contains the dashboard and pages grouped by business area.

The interface uses Tailwind CSS with shared color, font, and type-size tokens in `src/index.css`. Data services are placeholders until an API and authentication backend are connected.

React Router handles navigation. Each sidebar item opens its matching route (for example, `/bookings` or `/finance`), `/` redirects to `/dashboard`, and browser back/forward navigation is supported.

Customer profiles are available at `/customers/:customerId` from the customer directory. Each profile includes contact and address details, account metrics, bookings, and completed service history. Sample profiles start in `src/services/customerService.ts`; new profiles are saved in browser storage and linked to their bookings.

The service catalog uses one shared dialog component for create flows. Add a service with a new or existing category, type, price, duration, tax rate, description, coverage, inclusions, and customer preparation notes. Service profiles are available at `/services/:serviceId`; catalog edits are kept in browser storage for this prototype.

Employee profiles are available at `/employees/:employeeId` from the employee directory. Profiles include employment and contact records, team assignments, emergency contacts, skills, credentials, attendance, schedule, performance, and completed work history. New employee entries are stored in this browser for the prototype.

In the admin workspace, staff can add a booking from a direct call using an existing customer or create a new caller profile in the same flow. The form captures contact and service address details, service, preferred appointment, assignment, notes, and payment information. Booking records open at `/bookings/:bookingId`. The booking queue supports status and payment filters; each detail view includes customer and service links, scheduling and access notes, pricing, an activity trail, employee assignment, payment state, and operational priority. Booking, customer, and assignment changes are kept in browser storage for this prototype.

Complaints have their own queue and case page at `/complaints/:complaintId`. A case can be linked to its booking, customer, and service, assigned to an employee, escalated, resolved with a recorded outcome, and closed. Booking details link to related complaints, and customer profiles retain their complaint history. Complaint and operations records are saved in browser storage for this prototype. A separate Jobs page is not included yet.

## Development

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.
