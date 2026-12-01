import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function EmployeesPage() { return <ManagementPage module={getModule("employees")} />; }
