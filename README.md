# TrustOnServices Admin

TrustOnServices is a centralized home services management platform for administrators, managers, and employees. It brings customer enquiries, service bookings, job assignments, staff activity, and service operations into one workspace.

## Admin workspace

The dashboard and navigation cover the planned operational areas:

| Page | What it manages |
| --- | --- |
| Dashboard | Business performance, revenue, leads, bookings, jobs, and complaints |
| Customer Management | Customer profiles, contact details, and service history |
| CRM Management | Leads, follow-ups, deals, quotations, and conversions |
| Service Management | Service categories, offerings, prices, and packages |
| Booking Management | Customer requests, appointments, schedules, and cancellations |
| Job Management | Work orders, employee assignments, and job progress |
| Employee Management | Employees, managers, teams, availability, and performance |
| Complaint Management | Customer complaints, investigations, escalations, and resolutions |
| Review & Feedback | Ratings, reviews, and customer satisfaction |
| Payment & Finance | Payments, invoices, refunds, and outstanding balances |
| Reports & Analytics | Sales, revenue, employee, job, and customer performance |
| Administration & Settings | Users, roles, permissions, locations, and business settings |

## Project structure

- `src/shared/components` contains reusable visual building blocks such as buttons, icons, panels, badges, metrics, avatars, and data tables.
- `src/Layout` contains the responsive admin shell, header, and sidebar navigation.
- `src/contexts` contains app-wide page and navigation state.
- `src/services` contains shared admin data and module definitions. The current records are sample data for the interface.
- `src/features` contains the dashboard and pages grouped by business area.

The interface uses Tailwind CSS with shared color, font, and type-size tokens in `src/index.css`. Data services are placeholders until an API and authentication backend are connected.

React Router handles navigation. Each sidebar item opens its matching route (for example, `/bookings` or `/finance`), `/` redirects to `/dashboard`, and browser back/forward navigation is supported.

Customer profiles are available at `/customers/:customerId` from the customer directory. Each profile includes contact and address details, account metrics, upcoming bookings, and completed service history. Customer records in `src/services/customerService.ts` are sample data for the interface.

## Development

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.
