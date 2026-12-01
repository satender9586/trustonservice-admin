import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function ReportsPage() { return <ManagementPage module={getModule("reports")} />; }
