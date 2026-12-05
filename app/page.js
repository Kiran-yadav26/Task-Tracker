import DashboardClient from "@/components/DashboardClient";
import ProtectedPage from "@/components/ProtectedPage";
export default function Home() { return <ProtectedPage><DashboardClient /></ProtectedPage>; }
