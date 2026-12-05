import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";
export const metadata = { title: "Task Tracker", description: "A secure task tracker with MongoDB accounts and personal task management." };
export default function RootLayout({ children }) {
  return <html lang="en"><body><AuthProvider><Navbar />{children}</AuthProvider></body></html>;
}
