import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function FinancePage() { return <ManagementPage module={getModule("finance")} />; }
