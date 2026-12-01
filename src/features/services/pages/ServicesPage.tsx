import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function ServicesPage() { return <ManagementPage module={getModule("services")} />; }
