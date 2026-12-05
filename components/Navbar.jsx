"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
const links = [{ href: "/", label: "Dashboard" }, { href: "/tasks", label: "Tasks" }, { href: "/about", label: "About" }];
export default function Navbar() {
  const pathname = usePathname(); const router = useRouter(); const { user, loading, logout } = useAuth();
  async function handleLogout() { await logout(); router.replace("/login"); }
  return <header className="navbar"><div className="nav-inner">
    <Link className="brand" href={user ? "/" : "/login"}><span className="brand-mark">TT</span><span>Task Tracker</span></Link>
    <nav className="nav-links" aria-label="Primary navigation">
      {user && links.map((link) => { const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href); return <Link key={link.href} className={`nav-link ${active ? "active" : ""}`} href={link.href}>{link.label}</Link>; })}
      {!loading && (user ? <><span className="nav-user">{user.name}</span><button className="button nav-auth-button" type="button" onClick={handleLogout}>Log out</button></> : <><Link className="nav-link" href="/login">Log in</Link><Link className="button primary nav-auth-button" href="/register">Sign up</Link></>)}
    </nav>
  </div></header>;
}
