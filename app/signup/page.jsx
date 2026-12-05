"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound, Sparkles } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    if (password !== confirmPassword) return setError("Your passwords do not match.");

    setBusy(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create your account.");
      router.replace("/tasks");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <aside className="auth-art">
          <div className="auth-brand"><Sparkles size={20} /> TASK TRACKER</div>
          <div><p className="auth-kicker">A CLEARER DAY STARTS HERE</p><h1>Build better habits.<br/><span>One task at a time.</span></h1><p className="auth-copy">Create your personal workspace and keep your priorities moving forward.</p></div>
          <p className="auth-foot">Your goals deserve a place of their own.</p>
        </aside>
        <div className="auth-form-panel">
          <p className="auth-overline">GET STARTED</p><h2>Create account</h2><p className="auth-subtitle">It only takes a minute to set up your workspace.</p>
          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="signup-name">Full name</label><div className="auth-input"><UserRound size={18}/><input id="signup-name" autoComplete="name" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} required maxLength={60}/></div>
            <label htmlFor="signup-email">Email address</label><div className="auth-input"><Mail size={18}/><input id="signup-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} required/></div>
            <label htmlFor="signup-password">Password</label><div className="auth-input"><LockKeyhole size={18}/><input id="signup-password" type={showPassword?"text":"password"} autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8}/><button type="button" className="auth-eye" onClick={()=>setShowPassword(v=>!v)} aria-label="Toggle password visibility">{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
            <label htmlFor="signup-confirm">Confirm password</label><div className="auth-input"><LockKeyhole size={18}/><input id="signup-confirm" type="password" autoComplete="new-password" placeholder="Re-enter your password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/></div>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" disabled={busy}>{busy?"Creating account...":"Create account"} <ArrowRight size={17}/></button>
          </form>
          <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
        </div>
      </section>
      <style jsx>{`
        .auth-page{min-height:100vh;background:#f4f6fb;display:grid;place-items:center;padding:32px 18px;color:#1d2940}.auth-card{width:min(100%,980px);min-height:650px;background:#fff;border:1px solid #e8ebf2;border-radius:26px;overflow:hidden;display:grid;grid-template-columns: .9fr 1.1fr;box-shadow:0 28px 80px #1d2b4c18;animation:auth-in .5s ease both}.auth-art{padding:48px;background:linear-gradient(145deg,#202b58,#4652a0);color:#fff;display:flex;flex-direction:column;justify-content:space-between}.auth-brand{display:flex;align-items:center;gap:10px;font-size:12px;font-weight:850;letter-spacing:2px}.auth-kicker,.auth-overline{font-size:10px;font-weight:850;letter-spacing:2px;color:#9eafff}.auth-art h1{font-size:clamp(34px,4vw,48px);line-height:1.1;letter-spacing:-1.8px;margin:12px 0}.auth-art h1 span{color:#b7c1ff}.auth-copy{max-width:330px;color:#d5daf1;line-height:1.8;font-size:14px}.auth-foot{color:#c4cbed;font-size:12px;border-top:1px solid #ffffff30;padding-top:20px}.auth-form-panel{padding:54px 64px;display:flex;flex-direction:column;justify-content:center}.auth-overline{color:#6875ce;margin:0}.auth-form-panel h2{font-size:32px;letter-spacing:-1px;margin:10px 0 6px}.auth-subtitle{font-size:13px;color:#8490a4;margin:0 0 25px}.auth-form{display:flex;flex-direction:column}.auth-form label{font-size:12px;font-weight:750;color:#3e4a60;margin:0 0 8px}.auth-input{height:48px;border:1px solid #e1e5ee;border-radius:11px;display:flex;align-items:center;gap:10px;padding:0 13px;color:#8993a8;margin-bottom:17px}.auth-input:focus-within{border-color:#7884dc;box-shadow:0 0 0 4px #7884dc1c}.auth-input input{border:0;outline:0;min-width:0;flex:1;font:inherit;font-size:13px;color:#1d2940;background:transparent}.auth-eye{border:0;background:none;color:#8792a7;cursor:pointer}.auth-submit{height:50px;border:0;border-radius:11px;background:linear-gradient(100deg,#5363c8,#7882e3);color:white;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;margin-top:7px}.auth-submit:disabled{opacity:.65;cursor:wait}.auth-error{background:#fff0f1;color:#a33b45;border-radius:9px;padding:10px 12px;font-size:12px}.auth-switch{text-align:center;color:#8490a4;font-size:12px;margin:24px 0 0}.auth-switch a{color:#5b68c9;font-weight:800;text-decoration:none}@keyframes auth-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}@media(max-width:760px){.auth-card{grid-template-columns:1fr}.auth-art{padding:28px;gap:35px}.auth-form-panel{padding:34px 26px}}@media(prefers-reduced-motion:reduce){.auth-card{animation:none}}
      `}</style>
    </main>
  );
}
