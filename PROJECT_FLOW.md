# Project Flow — TrustOnServices

Last reviewed: 19 December 2026

This document tracks the implemented application flow, current data boundaries, and the next development steps. Update the status sections as features are completed.

## Project status

The current checkout is a React, TypeScript, Vite, and Tailwind admin frontend. The API server is maintained in the adjacent `trustonservice-api` project; API route and payload documentation lives in that project's `README.md`.

Backend models, controllers, routes, and database logic belong to the adjacent API project, not this frontend repository.

## Application entry and navigation

```mermaid
flowchart TD
  A[main.tsx] --> B[App.tsx]
  B --> C[Shared providers]
  C --> D[React Router]
  D --> E[Dashboard]
  D --> F[Workspace: Customers]
  D --> M[Workspace: Leads]
  D --> G[Workspace: Bookings]
  D --> H[Workspace: Complaints]
  D --> I[Business: Services]
  D --> J[Business: Employees]
  D --> K[Business: Reviews and Finance]
  D --> L[Administration: Settings]
```

The sidebar groups routes into Overview, Workspace, Business, and Administration. Service Operations are represented through separate Bookings and Complaints pages. There is no Jobs page. The login screen calls the shared API client through the auth API and context. Admin routes check the in-memory auth state before rendering.

## Booking flow

Staff can create a booking from a customer call in **Workspace → Bookings → Create booking**.

1. Select an existing customer or add a new caller profile.
2. Select an active service. Price, tax, category, and estimated duration come from the service catalog.
3. Enter the service location, preferred date and time, customer instructions, and internal notes.
4. Set priority, booking source, payment details, and optional employee assignment.
5. Save the booking. It appears in the queue and has a detail page with an activity history.
6. Confirm and assign the booking, then move it to **In progress** when work begins.
7. Record the completion summary, materials used, and customer handover. Completing the service moves the booking to **Completed**.
8. If an issue is reported after completion, staff can reopen the booking with a reason and log a complaint linked to that booking.

Confirmed leads can also be converted to pending bookings from the lead detail page. Conversion creates the customer and linked booking using the lead's contact and service data. Staff may add the schedule and service address afterward from booking details; employee assignment stays blocked until both are present. Direct-call booking creation uses the protected `POST /api/v1/bookings` endpoint. Both flows rely on the shared API client's cookie credentials.

```mermaid
flowchart LR
  A[Customer call] --> B{Existing customer?}
  B -- Yes --> C[Select customer]
  B -- No --> D[Create customer profile]
  C --> E[Choose active service]
  D --> E
  E --> F[Schedule and address]
  F --> G[Confirm and assign]
  G --> H[In progress]
  H --> I[Record completion]
  I --> J[Completed]
  J -->|Issue after service| K[Reopen with reason]
  K --> L[Follow-up work or linked complaint]
  M[Confirmed lead] --> N[Convert to pending booking]
  N --> O[Add schedule and address]
  O --> G
```

## Customer and complaint flow

- Customer records created during booking are added to the customer directory.
- Customer profiles link to their bookings, recorded service history, and complaints.
- Complaints have their own queue and detail page. A complaint can be linked to its customer and booking, assigned to an employee, updated through investigation, and closed with a resolution.
- Booking details provide a shortcut to create a complaint against the originating booking.

## Service and employee flow

- Services are managed under **Business → Service Management**.
- Staff can add or edit service details, prices, tax, duration, coverage, and preparation notes.
- Availability can be **Active**, **Inactive**, or **Draft**. Only active services are offered in the booking form.
- Employee directory records link to employee detail pages, including schedule, credentials, attendance, and clickable work history.
- Work history can link to a related customer, booking, or complaint when the reference is available.

## Current data flow and persistence

```mermaid
flowchart LR
  A[Page / form] --> B[Feature context]
  B --> C[Seed data or user action]
  B --> D[Browser localStorage]
  E[Future API controllers] -. pending .-> F[Database]
```

Customer, booking, service, employee, and operations screens use feature contexts and API requests where connected; remaining prototype data may still use browser `localStorage`. Leads use the API for listing and status updates. Confirmed lead conversion calls `POST /api/v1/bookings/from-lead/:leadId`; manual booking creation calls `POST /api/v1/bookings`. The shared Axios client sends cookie credentials and derives its local default API host from the current browser hostname, so `localhost` and `127.0.0.1` use matching cookie hosts. Set `VITE_API_BASE_URL` when the API is not available on the frontend hostname at port `3000`.

Authentication UI and routing call `/auth/login` and `/auth/me`. The frontend sends cookies with API requests and checks the existing login when the app starts. The backend must issue a valid cookie from login and authorize protected API requests.

## Routes

| Route | Purpose |
| --- | --- |
| `/login` | Login UI; calls `/auth/login`; app startup restores auth state through `/auth/me` |
| `/dashboard` | Operations overview |
| `/customers` and `/customers/:customerId` | Customer directory and complete customer profile |
| `/leads` and `/leads/:leadId` | Lead pipeline and full lead profile, including linked records, follow-ups, and status history |
| `/services` and `/services/:serviceId` | Service catalog and service setup |
| `/bookings` and `/bookings/:bookingId` | Booking queue, assignment, completion, and reopening |
| `/complaints` and `/complaints/:complaintId` | Complaint queue and case management |
| `/employees` and `/employees/:employeeId` | Employee directory and full profile |
| `/reviews`, `/finance`, `/reports`, `/settings` | Business and administration screens; these still use generic prototype data |

## Development checks

```sh
npm install
npm run dev
npm run lint
npm run build
```

At the time of this review, `npm run lint` and `npm run build` both pass.

## Next steps

- [ ] Keep API README payload examples in sync with the adjacent API implementation.
- [ ] Verify cross-origin cookie configuration when deploying the frontend and API on separate hosts.
- [ ] Replace browser-only persistence with API requests and handle loading, empty, validation, and error states.
- [ ] Replace generic Reviews, Finance, Reports, and Settings tables with their real workflows.
- [ ] Add automated tests for schema validation, booking lifecycle, reopening, and complaint linkage.
