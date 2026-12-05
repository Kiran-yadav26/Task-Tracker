import TaskDetailClient from "@/components/TaskDetailClient";
import ProtectedPage from "@/components/ProtectedPage";
export const metadata = { title: "Task Details | Task Tracker" };
export default async function TaskDetailPage({ params }) { const { id } = await params; return <ProtectedPage><TaskDetailClient id={id} /></ProtectedPage>; }
