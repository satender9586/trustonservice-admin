import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function JobsPage() { return <ManagementPage module={getModule("jobs")} />; }
