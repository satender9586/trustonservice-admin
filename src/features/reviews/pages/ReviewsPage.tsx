import ManagementPage from "../../management/pages/ManagementPage";
import { getModule } from "../../../services/adminData";
export default function ReviewsPage() { return <ManagementPage module={getModule("reviews")} />; }
