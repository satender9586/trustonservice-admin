import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./Layout/AppLayout";
import { AppProvider } from "./contexts/AppContext";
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
import LeadsPage from "./features/leads/pages/LeadsPage";
import LeadDetailsPage from "./features/leads/pages/LeadDetailsPage";
import { LeadProvider } from "./features/leads/context/LeadContext";

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
      <AuthProvider>
        <LeadProvider>
        <ServiceCatalogProvider>
          <CustomerDirectoryProvider>
          <EmployeeProvider>
            <BookingProvider>
              <ServiceOperationsProvider>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/dashboard" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/customers" element={<ProtectedRoute><AppLayout><CustomersPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/leads" element={<ProtectedRoute><AppLayout><LeadsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/leads/:leadId" element={<ProtectedRoute><AppLayout><LeadDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/customers/:customerId" element={<ProtectedRoute><AppLayout><CustomerDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/services" element={<ProtectedRoute><AppLayout><ServicesPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/services/:serviceId" element={<ProtectedRoute><AppLayout><ServiceDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/employees" element={<ProtectedRoute><AppLayout><EmployeesPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/employees/:employeeId" element={<ProtectedRoute><AppLayout><EmployeeDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/bookings" element={<ProtectedRoute><AppLayout><BookingsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/bookings/:bookingId" element={<ProtectedRoute><AppLayout><BookingDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/complaints" element={<ProtectedRoute><AppLayout><ComplaintsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/complaints/:complaintId" element={<ProtectedRoute><AppLayout><ComplaintDetailsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/reviews" element={<ProtectedRoute><AppLayout><ReviewsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/finance" element={<ProtectedRoute><AppLayout><FinancePage /></AppLayout></ProtectedRoute>} />
                  <Route path="/reports" element={<ProtectedRoute><AppLayout><ReportsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="/settings" element={<ProtectedRoute><AppLayout><SettingsPage /></AppLayout></ProtectedRoute>} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </ServiceOperationsProvider>
            </BookingProvider>
          </EmployeeProvider>
          </CustomerDirectoryProvider>
        </ServiceCatalogProvider>
        </LeadProvider>
      </AuthProvider>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
