import TasksPageClient from "@/components/TasksPageClient";
import ProtectedPage from "@/components/ProtectedPage";
export const metadata = { title: "Tasks | Task Tracker" };
export default function TasksPage() { return <ProtectedPage><TasksPageClient /></ProtectedPage>; }
