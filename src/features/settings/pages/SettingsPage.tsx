import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function SettingsPage() { return <ManagementPage module={getModule("settings")} />; }
