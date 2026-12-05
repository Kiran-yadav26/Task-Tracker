"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!email.trim() || !password) {
      setMessageType("error");
      setMessage("Please enter both your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessageType("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!/^\\d{8}$/.test(password)) {
      setMessageType("error");
      setMessage("Password must contain exactly 8 digits.");
      return;
    }

    // Demo-only sign-in: this is a browser-side session, not secure authentication.
    window.localStorage.setItem("task-tracker-demo-user", email.trim().toLowerCase());
    setMessageType("success");
    setMessage("Login successful! Opening your tasks...");
    router.push("/tasks");
  }

  return (
    <main className="login-shell">
      <div className="login-glow login-glow-one" />
      <div className="login-glow login-glow-two" />

      <section className="login-card">
        <div className="login-intro">
          <div className="login-logo"><Sparkles size={22} /></div>
          <p className="login-eyebrow">WELCOME BACK</p>
          <h1>Make room for<br /><span>great work.</span></h1>
          <p className="login-description">Sign in to organise your day, keep your focus, and make progress one task at a time.</p>

          <div className="login-benefit">
            <span className="benefit-icon"><CheckCircle2 size={18} /></span>
            <div><strong>Your work, in one place</strong><small>Simple planning. Clear progress.</small></div>
          </div>
          <div className="login-quote">“Small steps every day add up to big results.”</div>
        </div>

        <div className="login-form-side">
          <div className="form-heading">
            <span className="form-kicker">YOUR WORKSPACE</span>
            <h2>Sign in</h2>
            <p>Enter your details to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="login-email">Email address</label>
            <div className="login-input-wrap">
              <Mail size={18} />
              <input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>

            <div className="password-label-row">
              <label htmlFor="login-password">Password</label>
              <button type="button" className="forgot-link" onClick={() => { setMessageType("error"); setMessage("Password recovery will be available after authentication is connected."); }}>Forgot password?</button>
            </div>
            <div className="login-input-wrap">
              <LockKeyhole size={18} />
              <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter 8-digit password" inputMode="numeric" maxLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
              <button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button className="login-submit" type="submit">Continue <ArrowRight size={18} /></button>
            {message && <p role="status" className={`login-message ${messageType}`}>{message}</p>}
          </form>

          <div className="login-divider"><span>NEW TO TASK TRACKER?</span></div>
          <p className="signup-note">You can start organising right away. <Link href="/tasks">Explore your tasks</Link></p>
          <p className="demo-note">Demo login · Any valid email and any 8-digit password works. No password is stored.</p>
        </div>
      </section>
      <p className="login-footer">© {new Date().getFullYear()} Task Tracker. Built for focused days.</p>

      <style jsx>{`
        .login-shell{min-height:calc(100vh - 70px);position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:56px 22px 28px;background:#f5f7fb;color:#172033}
        .login-glow{position:absolute;border-radius:999px;filter:blur(2px);pointer-events:none}.login-glow-one{width:420px;height:420px;background:rgba(91,104,232,.09);top:-190px;left:-140px}.login-glow-two{width:360px;height:360px;background:rgba(28,183,165,.09);right:-140px;bottom:-170px}
        .login-card{position:relative;z-index:1;width:min(100%,960px);display:grid;grid-template-columns: .95fr 1.05fr;background:#fff;border:1px solid #e8ebf2;border-radius:28px;overflow:hidden;box-shadow:0 28px 80px rgba(29,43,76,.12);animation:login-rise .65s cubic-bezier(.2,.8,.2,1) both}
        .login-intro{padding:58px 48px;background:linear-gradient(145deg,#202b58 0%,#303d7d 58%,#4652a0 100%);color:#fff;display:flex;flex-direction:column;align-items:flex-start}
        .login-logo{width:48px;height:48px;border:1px solid rgba(255,255,255,.24);border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.12);color:#c9d1ff;margin-bottom:38px}
        .login-eyebrow,.form-kicker{font-size:11px;font-weight:800;letter-spacing:2px}.login-eyebrow{color:#b9c4ff;margin:0 0 14px}
        .login-intro h1{font-size:clamp(34px,4vw,48px);line-height:1.08;letter-spacing:-2px;margin:0;font-weight:800}.login-intro h1 span{color:#aebaff}
        .login-description{color:#d2d8f2;line-height:1.75;font-size:14px;max-width:330px;margin:20px 0 38px}
        .login-benefit{display:flex;align-items:center;gap:12px}.benefit-icon{width:36px;height:36px;border-radius:11px;background:rgba(130,231,202,.14);color:#8de6cc;display:grid;place-items:center}.login-benefit strong,.login-benefit small{display:block}.login-benefit strong{font-size:13px}.login-benefit small{color:#c2cbed;font-size:11px;margin-top:4px}
        .login-quote{border-top:1px solid rgba(255,255,255,.17);padding-top:22px;margin-top:auto;color:#c8d0ed;font-size:12px;font-style:italic;width:100%}
        .login-form-side{padding:60px 58px;display:flex;flex-direction:column;justify-content:center}.form-kicker{color:#6c78c8}.form-heading h2{font-size:32px;letter-spacing:-1px;margin:10px 0 6px}.form-heading p{font-size:13px;color:#7d879b;margin:0 0 32px}
        .login-form{display:flex;flex-direction:column}.login-form label{font-size:12px;font-weight:700;color:#38445c;margin-bottom:9px}.login-input-wrap{height:50px;border:1px solid #e1e5ee;border-radius:12px;display:flex;align-items:center;gap:11px;padding:0 14px;color:#8993a8;margin-bottom:22px;transition:border-color .2s,box-shadow .2s,transform .2s}.login-input-wrap:focus-within{border-color:#7782db;box-shadow:0 0 0 4px rgba(103,116,218,.12);transform:translateY(-1px)}.login-input-wrap input{border:0;outline:0;min-width:0;flex:1;background:transparent;color:#1c2740;font:inherit;font-size:13px}.login-input-wrap input::placeholder{color:#aab1bf}
        .password-label-row{display:flex;justify-content:space-between;align-items:center}.forgot-link{border:0;background:none;color:#6571c5;font-size:11px;font-weight:700;cursor:pointer;padding:0 0 9px}.password-toggle{border:0;background:none;color:#8993a8;display:grid;place-items:center;cursor:pointer;padding:4px}
        .login-submit{height:51px;border:0;border-radius:12px;background:linear-gradient(100deg,#5363c8,#7882e3);color:white;font-weight:750;font-size:13px;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;box-shadow:0 10px 22px rgba(91,105,207,.22);transition:transform .2s,box-shadow .2s}.login-submit:hover{transform:translateY(-2px);box-shadow:0 14px 26px rgba(91,105,207,.3)}.login-submit:active{transform:scale(.985)}
        .login-message{font-size:12px;line-height:1.5;margin:13px 0 0;padding:10px 12px;border-radius:9px}.login-message.error{color:#a33b45;background:#fff0f1}.login-message.success{color:#167354;background:#eaf9f2}
        .login-divider{display:flex;align-items:center;gap:12px;margin:30px 0 16px;color:#a1a8b7;font-size:9px;font-weight:800;letter-spacing:1.4px}.login-divider:before,.login-divider:after{content:"";height:1px;background:#edf0f5;flex:1}.signup-note{text-align:center;font-size:11px;color:#7d879b;margin:0}.signup-note a{color:#5b68c9;text-decoration:none;font-weight:800}.signup-note a:hover{text-decoration:underline}.demo-note{text-align:center;font-size:10px;color:#a4abba;margin:25px 0 0}.login-footer{position:relative;z-index:1;color:#9aa3b3;font-size:10px;margin:22px 0 0}
        @keyframes login-rise{from{opacity:0;transform:translateY(18px) scale(.99)}to{opacity:1;transform:translateY(0) scale(1)}}@media(max-width:720px){.login-shell{padding:30px 14px 22px}.login-card{grid-template-columns:1fr;border-radius:22px}.login-intro{padding:30px 28px}.login-logo{margin-bottom:20px}.login-description{margin:14px 0 22px}.login-quote{margin-top:24px}.login-form-side{padding:36px 28px}}@media(prefers-reduced-motion:reduce){.login-card{animation:none}.login-input-wrap,.login-submit{transition:none}}
      `}</style>
    </main>
  );
}
