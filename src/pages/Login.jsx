import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Helmet } from "react-helmet-async";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import PipRobot from "../components/auth/PipRobot";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [authError, setAuthError] = useState(null);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStatus, setForgotStatus] = useState(null);
  const [mood, setMood] = useState("idle");
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [gaze, setGaze] = useState(0);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { email: "", password: "" } });
  const emailRegistration = register("email", { required: "Email is required" });

  useEffect(() => {
    if (!isForgotModalOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsForgotModalOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isForgotModalOpen]);

  const handleForgotPasswordSubmit = (event) => {
    event.preventDefault();
    if (!forgotEmail || !forgotEmail.includes("@")) {
      setForgotStatus({ type: "error", message: "Please provide a valid email address." });
      return;
    }
    setForgotStatus({ type: "success", message: `Password reset instructions have been dispatched to ${forgotEmail}. Please check your inbox.` });
  };

  const onSubmit = async (data) => {
    try {
      setAuthError(null);
      setMood("loading");
      await new Promise((resolve) => setTimeout(resolve, 600));
      const result = await login(data.email, data.password);
      if (!result.success) {
        setMood("error");
        setAuthError("Invalid email or password. Create an account if you are new.");
        return;
      }
      setMood("success");
      await new Promise((resolve) => setTimeout(resolve, 450));
      navigate(location.state?.from || "/", { replace: true });
    } catch {
      setMood("error");
      setAuthError("Unable to sign in. Please try again.");
    }
  };

  const trackGaze = (event) => {
    const input = event.currentTarget;
    const bounds = input.getBoundingClientRect();
    const progress = event.type === "pointermove"
      ? (event.clientX - bounds.left) / bounds.width
      : input.value.length ? input.selectionStart / input.value.length : 0.5;
    setGaze((progress - 0.5) * 2);
    setMood("typing");
  };

  return <>
    <Helmet><title>Account Login | Roiser</title></Helmet>
    <main onPointerMove={(event) => setGaze((event.clientX / window.innerWidth - 0.5) * 2)} className="min-h-[calc(100vh-80px)] overflow-x-clip bg-[#F7F6F3] px-4">
      <Container className="max-w-6xl py-8 sm:py-12 lg:py-16">
        <div className="grid min-w-0 overflow-hidden rounded-[24px] border border-black/[0.05] bg-white shadow-[0_30px_70px_-20px_rgba(0,0,0,0.09),0_4px_16px_-4px_rgba(0,0,0,0.04)] lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="flex min-w-0 flex-col justify-between bg-[radial-gradient(ellipse_at_50%_15%,#efeee9,#dad7d0)] p-6 sm:p-10">
            <div><p className="font-[Geist_Mono] text-[10px] tracking-[0.22em] text-[#74787C]">ROISER ATELIER</p><h2 className="mt-3 font-Jost text-2xl font-medium tracking-tight text-[#1A1A1A]">A little help, always in style.</h2></div>
            <div className="my-5 rounded-[22px] border border-white/80 bg-white/65 px-4 pb-0 pt-3 shadow-[0_20px_45px_-25px_rgba(0,0,0,.28)] sm:my-7 sm:px-6">
              <PipRobot mood={mood} passwordFocused={passwordFocused} passwordVisible={passwordVisible} gaze={gaze} />
              <div className="-mt-1 flex justify-center pb-4"><span className="rounded-full border border-black/10 bg-white/80 px-3 py-1 font-[Geist_Mono] text-[9px] tracking-widest text-[#55565a]">PIP // {mood === "loading" ? "VERIFYING" : passwordFocused ? "PRIVACY SHIELD" : mood === "error" ? "CHECK DETAILS" : "READY"}</span></div>
            </div>
            <ul className="space-y-2.5 border-t border-black/10 pt-4 text-xs text-[#55565a]"><li className="flex gap-3"><span className="font-[Geist_Mono] text-[10px] text-[#96948d]">01 /</span> Express checkout</li><li className="flex gap-3"><span className="font-[Geist_Mono] text-[10px] text-[#96948d]">02 /</span> Saved wishlist</li><li className="flex gap-3"><span className="font-[Geist_Mono] text-[10px] text-[#96948d]">03 /</span> Live order tracking</li></ul>
          </aside>
          <section className="min-w-0 bg-white p-6 sm:p-12 lg:p-16">
          <nav className="mb-8 flex rounded-full bg-[#F3F2EE] p-1 text-center text-xs font-medium" aria-label="Account access">
            <span aria-current="page" className="flex-1 rounded-full bg-white px-3 py-2 text-[#1A1A1A] shadow-sm">Sign In</span>
            <Link to="/signup" state={location.state} className="flex-1 rounded-full px-3 py-2 text-[#74787C] transition hover:text-[#1A1A1A]">Create Account</Link>
          </nav>
          <header className="mb-6">
            <p className="mb-2 font-[Geist_Mono] text-[10px] tracking-[0.22em] text-neutral-400">ROISER MEMBER PORTAL</p>
            <h1 className="font-Jost text-3xl font-semibold tracking-tight text-[#151515] sm:text-4xl">Welcome back</h1>
            <p className="mt-1 text-sm text-[#74787C]">Your wardrobe, thoughtfully within reach.</p>
          </header>
          {authError && <div role="alert" className="mb-4 animate-[pip-no_.12s_ease-in-out_3] rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700">{authError}</div>}
          <form onSubmit={handleSubmit(onSubmit, () => setMood("error"))} onMouseEnter={() => setMood("hover")} onMouseLeave={() => setMood("idle")} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">Email Address *</label>
              <input type="email" autoComplete="email" required {...emailRegistration} onFocus={() => setMood("typing")} onPointerMove={trackGaze} onChange={(event) => { emailRegistration.onChange(event); trackGaze(event); }} placeholder="name@example.com" className={`h-[52px] w-full min-w-0 rounded-2xl border px-5 text-sm outline-none transition focus:bg-white focus:ring-4 focus:ring-black/[0.04] ${errors.email ? "animate-[auth-field-shake_.24s_ease-in-out] border-[#D93F44] bg-[#FFF0EF]" : "border-transparent bg-[#F3F2EE] focus:border-[#151515]"}`} />
              {errors.email && <span className="mt-1 block text-xs text-red-600">{errors.email.message}</span>}
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2"><label htmlFor="login-password" className="text-xs font-semibold text-[#1A1A1A]">Password *</label><button type="button" onClick={() => { setIsForgotModalOpen(true); setForgotStatus(null); }} className="text-xs text-[#E53E3E] hover:underline">Forgot Password?</button></div>
              <div className="relative">
                <input id="login-password" type={passwordVisible ? "text" : "password"} autoComplete="current-password" required {...register("password", { required: "Password is required" })} onFocus={() => { setPasswordFocused(true); setMood("idle"); }} onBlur={() => setPasswordFocused(false)} placeholder="Enter your password" className={`h-[52px] w-full min-w-0 rounded-2xl border bg-[#F3F2EE] py-0 pl-5 pr-20 text-sm outline-none transition focus:border-[#151515] focus:bg-white focus:ring-4 focus:ring-black/[0.04] ${errors.password ? "animate-[auth-field-shake_.24s_ease-in-out] border-[#D93F44] bg-[#FFF0EF]" : "border-transparent"}`} />
                <button type="button" aria-label={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible((visible) => !visible)} className="absolute inset-y-0 right-4 text-xs font-semibold text-[#74787C] hover:text-[#E53E3E]">{passwordVisible ? "Hide" : "Show"}</button>
              </div>
              {errors.password && <span className="mt-1 block text-xs text-red-600">{errors.password.message}</span>}
            </div>
            <Button type="submit" disabled={isSubmitting} variant="secondary" size="lg" className="h-12 w-full rounded-2xl bg-[#151515] py-0 text-sm font-medium shadow-[0_8px_20px_-6px_rgba(0,0,0,.3)] transition-colors hover:bg-[#E53E3E] active:scale-[0.99]">
              {isSubmitting ? <span className="inline-flex items-center gap-2"><i className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Signing in...</span> : "Sign In"}
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-[#74787C]">New to Roiser? <Link to="/signup" state={location.state} className="font-semibold text-[#1A1A1A] underline underline-offset-4 hover:text-[#E53E3E]">Create your account</Link></p>
          </section>
        </div>
        {isForgotModalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-labelledby="forgot-title" className="w-full max-w-md space-y-4 rounded-2xl border border-black/5 bg-[#FBFAF8] p-6 shadow-2xl">
            <h2 id="forgot-title" className="font-Jost text-lg font-bold text-[#151515]">Reset Account Password</h2>
            <p className="text-xs leading-relaxed text-[#74787C]">Enter your registered email address and we will dispatch a secure link to reset your account credentials.</p>
            {forgotStatus ? <div role="status" className={`rounded-lg border p-3 text-xs leading-relaxed ${forgotStatus.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>{forgotStatus.message}</div> : <form onSubmit={handleForgotPasswordSubmit} className="space-y-3"><input type="email" required placeholder="name@example.com" value={forgotEmail} onChange={(event) => setForgotEmail(event.target.value)} className="h-12 w-full rounded-full border border-gray-200 bg-[#F4F4F5] px-5 text-sm outline-none focus:border-[#1A1A1A] focus:ring-4 focus:ring-black/[0.04]" /><Button type="submit" variant="primary" className="w-full rounded-full">Send Reset Link</Button></form>}
            <div className="border-t border-gray-100 pt-3 text-right"><button type="button" onClick={() => setIsForgotModalOpen(false)} className="text-xs font-semibold text-gray-500 hover:text-black">Close</button></div>
          </div>
        </div>}
      </Container>
    </main>
  </>;
};

export default Login;
