import type { ComponentType } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./Layout/AppLayout";
import { AppProvider, type PageKey } from "./contexts/AppContext";
import BookingsPage from "./features/bookings/pages/BookingsPage";
import ComplaintsPage from "./features/complaints/pages/ComplaintsPage";
import CustomersPage from "./features/customers/pages/CustomersPage";
import CustomerDetailsPage from "./features/customers/pages/CustomerDetailsPage";
import CrmPage from "./features/crm/pages/CrmPage";
import DashboardPage from "./features/dashboard/pages/DashboardPage";
import EmployeesPage from "./features/employees/pages/EmployeesPage";
import FinancePage from "./features/finance/pages/FinancePage";
import JobsPage from "./features/jobs/pages/JobsPage";
import ReportsPage from "./features/reports/pages/ReportsPage";
import ReviewsPage from "./features/reviews/pages/ReviewsPage";
import ServicesPage from "./features/services/pages/ServicesPage";
import SettingsPage from "./features/settings/pages/SettingsPage";

const pages: { key: PageKey; Component: ComponentType }[] = [
  { key: "dashboard", Component: DashboardPage },
  { key: "customers", Component: CustomersPage },
  { key: "crm", Component: CrmPage },
  { key: "services", Component: ServicesPage },
  { key: "bookings", Component: BookingsPage },
  { key: "jobs", Component: JobsPage },
  { key: "employees", Component: EmployeesPage },
  { key: "complaints", Component: ComplaintsPage },
  { key: "reviews", Component: ReviewsPage },
  { key: "finance", Component: FinancePage },
  { key: "reports", Component: ReportsPage },
  { key: "settings", Component: SettingsPage },
];

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/customers/:customerId" element={<AppLayout><CustomerDetailsPage /></AppLayout>} />
          {pages.map(({ key, Component }) => (
            <Route
              key={key}
              path={`/${key}`}
              element={
                <AppLayout>
                  <Component />
                </AppLayout>
              }
            />
          ))}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
