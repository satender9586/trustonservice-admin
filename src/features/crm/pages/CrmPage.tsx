import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function CrmPage() { return <ManagementPage module={getModule("crm")} />; }
