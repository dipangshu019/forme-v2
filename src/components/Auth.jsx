import { useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { Activity, ArrowRight, Mail, Lock, Chrome } from "lucide-react";
import { motion } from "motion/react";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      if (!isSupabaseConfigured) throw new Error("Add your Supabase URL and publishable/anon key to .env.local first.");
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        setMessage("Account created. Check your email to verify your address, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) { setMessage(err.message || "Something went wrong."); }
    finally { setBusy(false); }
  }
  async function google() {
    if (!isSupabaseConfigured) { setMessage("Configure Supabase first."); return; }
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
    if (error) setMessage(error.message);
  }
  async function reset() {
    if (!email) { setMessage("Enter your email address first."); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/` });
    setMessage(error ? error.message : "Password reset email sent.");
  }
  return <main className="auth-screen"><motion.div className="auth-card glass" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.45}}>
    <div className="brand"><span className="brand-mark">F</span><span>FORME<small>PERSONAL FITNESS OS</small></span></div>
    <div className="auth-kicker">YOUR NEXT CHAPTER STARTS HERE</div><h1>{mode==="signup"?"Create your account.":"Welcome back."}</h1>
    <p className="muted">A calmer, clearer way to track your fitness journey.</p>
    <form onSubmit={submit} className="auth-form">
      <label>Email address<div className="input-icon"><Mail size={17}/><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></div></label>
      <label>Password<div className="input-icon"><Lock size={17}/><input type="password" required minLength="8" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></div></label>
      <button className="primary-btn full" disabled={busy}>{busy?"Please wait…":mode==="signup"?"Create account":"Sign in"} <ArrowRight size={17}/></button>
    </form>
    <button className="google-btn full" onClick={google}><Chrome size={17}/> Continue with Google</button>
    <div className="auth-links"><button onClick={()=>setMode(mode==="signup"?"login":"signup")}>{mode==="signup"?"Already have an account? Sign in":"Create an account"}</button><button onClick={reset}>Forgot password?</button></div>
    {message&&<div className="notice">{message}</div>}
    <div className="auth-foot"><Activity size={15}/> Your fitness data is private to your account.</div>
  </motion.div></main>
}