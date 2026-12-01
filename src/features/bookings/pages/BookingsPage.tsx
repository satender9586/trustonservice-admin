import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function BookingsPage() { return <ManagementPage module={getModule("bookings")} />; }
