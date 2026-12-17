import type { ComponentType } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./Layout/AppLayout";
import { AppProvider, type PageKey } from "./contexts/AppContext";
import BookingsPage from "./features/bookings/pages/BookingsPage";
import BookingDetailsPage from "./features/bookings/pages/BookingDetailsPage";
import { BookingProvider } from "./features/bookings/context/BookingContext";
import ComplaintsPage from "./features/complaints/pages/ComplaintsPage";
import ComplaintDetailsPage from "./features/complaints/pages/ComplaintDetailsPage";
import { ServiceOperationsProvider } from "./contexts/ServiceOperationsContext";
import CustomersPage from "./features/customers/pages/CustomersPage";
import CustomerDetailsPage from "./features/customers/pages/CustomerDetailsPage";
import { CustomerDirectoryProvider } from "./features/customers/context/CustomerDirectoryContext";
import DashboardPage from "./features/dashboard/pages/DashboardPage";
import EmployeesPage from "./features/employees/pages/EmployeesPage";
import EmployeeDetailsPage from "./features/employees/pages/EmployeeDetailsPage";
import { EmployeeProvider } from "./features/employees/context/EmployeeContext";
import FinancePage from "./features/finance/pages/FinancePage";
import ReportsPage from "./features/reports/pages/ReportsPage";
import ReviewsPage from "./features/reviews/pages/ReviewsPage";
import ServicesPage from "./features/services/pages/ServicesPage";
import ServiceDetailsPage from "./features/services/pages/ServiceDetailsPage";
import { ServiceCatalogProvider } from "./features/services/context/ServiceCatalogContext";
import SettingsPage from "./features/settings/pages/SettingsPage";
import LoginPage from "./features/auth/pages/LoginPage";
import { AuthProvider } from "./features/auth/context/AuthContext";
import { ProtectedRoute } from "./features/auth/components/ProtectedRoute";

const pages: { key: PageKey; Component: ComponentType }[] = [
  { key: "dashboard", Component: DashboardPage },
  { key: "customers", Component: CustomersPage },
  { key: "services", Component: ServicesPage },
  { key: "bookings", Component: BookingsPage },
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
      <AuthProvider>
        <ServiceCatalogProvider>
          <CustomerDirectoryProvider>
          <EmployeeProvider>
            <BookingProvider>
              <ServiceOperationsProvider>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/customers/:customerId" element={<ProtectedRoute><AppLayout><CustomerDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/services/:serviceId" element={<ProtectedRoute><AppLayout><ServiceDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/employees/:employeeId" element={<ProtectedRoute><AppLayout><EmployeeDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/bookings/:bookingId" element={<ProtectedRoute><AppLayout><BookingDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/complaints/:complaintId" element={<ProtectedRoute><AppLayout><ComplaintDetailsPage /></AppLayout></ProtectedRoute>} />
                  {pages.map(({ key, Component }) => (
                    <Route key={key} path={`/${key}`} element={<ProtectedRoute><AppLayout><Component /></AppLayout></ProtectedRoute>} />
                  ))}
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </ServiceOperationsProvider>
            </BookingProvider>
          </EmployeeProvider>
          </CustomerDirectoryProvider>
        </ServiceCatalogProvider>
      </AuthProvider>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
