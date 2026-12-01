import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function ComplaintsPage() { return <ManagementPage module={getModule("complaints")} />; }
