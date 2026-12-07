import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Helmet } from "react-helmet-async";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import PipRobot from "../components/auth/PipRobot";
import { useAuth } from "../hooks/useAuth";

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [authError, setAuthError] = useState(null);
  const [mood, setMood] = useState("idle");
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [gaze, setGaze] = useState(0);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: "", email: "", password: "", acceptTerms: false },
  });
  const nameRegistration = register("name", { required: "Name is required" });
  const emailRegistration = register("email", { required: "Valid email is required" });
  const passwordRegistration = register("password", {
    required: "Password is required",
    minLength: { value: 6, message: "Minimum 6 characters" },
  });
  const passwordValue = watch("password", "");
  const passwordStrength =
    passwordValue.length === 0
      ? 0
      : Math.min(
          3,
          Number(passwordValue.length >= 6) +
            Number(/[A-Z]/.test(passwordValue) && /[a-z]/.test(passwordValue)) +
            Number(/[0-9\W]/.test(passwordValue)),
        );
  const strengthColor = [
    "bg-transparent",
    "bg-[#E5484D]",
    "bg-[#F59E0B]",
    "bg-[#10B981]",
  ][passwordStrength];
  const submitButtonClassName = [
    "h-12 min-h-12 w-full rounded-full border border-[#1A1A1A]",
    "bg-[#1A1A1A] px-5 py-0 text-sm font-semibold leading-none tracking-normal",
    "text-white transition-colors hover:border-[#E53E3E] hover:bg-[#E53E3E]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53E3E]",
    "focus-visible:ring-offset-2 disabled:cursor-not-allowed",
    "disabled:border-[#74787C] disabled:bg-[#74787C] disabled:opacity-50",
  ].join(" ");
  const accountTabClassName = [
    "flex h-11 min-h-11 flex-1 items-center justify-center whitespace-nowrap",
    "rounded-full border border-transparent px-3 py-0",
    "text-xs font-semibold leading-none tracking-normal",
  ].join(" ");
  const authCardClassName = [
    "grid min-w-0 overflow-visible rounded-[24px] border border-black/[0.05] bg-white",
    "shadow-[0_30px_70px_-20px_rgba(0,0,0,0.09),0_4px_16px_-4px_rgba(0,0,0,0.04)]",
    "lg:overflow-hidden lg:grid-cols-[0.9fr_1.1fr]",
  ].join(" ");

  const trackGaze = (event) => {
    const input = event.currentTarget;
    const bounds = input.getBoundingClientRect();
    const progress =
      event.type === "pointermove"
        ? (event.clientX - bounds.left) / bounds.width
        : input.value.length
          ? input.selectionStart / input.value.length
          : 0.5;
    setGaze((progress - 0.5) * 2);
    setMood("typing");
  };

  const onSubmit = async (data) => {
    try {
      setAuthError(null);
      setMood("loading");
      await new Promise((resolve) => setTimeout(resolve, 600));
      const result = await signup({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      if (!result.success) {
        setMood("error");
        setAuthError(result.error || "Unable to create account. Please try again.");
        return;
      }
      setMood("success");
      await new Promise((resolve) => setTimeout(resolve, 450));
      navigate(location.state?.from || "/", { replace: true });
    } catch {
      setMood("error");
      setAuthError("Unable to create account. Please try again.");
    }
  };

  return (
    <>
      <Helmet>
        <title>Create Account | Roiser eCommerce</title>
      </Helmet>
      <main
        onPointerMove={(event) =>
          setGaze((event.clientX / window.innerWidth - 0.5) * 2)
        }
        className="min-h-[calc(100vh-80px)] overflow-x-clip bg-[#F7F6F3] px-3 sm:px-4"
      >
        <Container className="max-w-340 py-5 sm:py-8 lg:py-16">
          <div className={authCardClassName}>
            <aside className="hidden min-w-0 flex-col justify-between bg-[radial-gradient(ellipse_at_50%_15%,#efeee9,#dad7d0)] p-5 sm:p-8 lg:flex lg:p-10">
              <div>
                <p className="font-[Geist_Mono] text-[10px] tracking-[0.22em] text-[#74787C]">
                  ROISER ATELIER
                </p>
                <h2 className="mt-3 font-Jost text-2xl font-medium tracking-tight text-[#1A1A1A]">
                  A little help, always in style.
                </h2>
              </div>
              <div className="my-4 rounded-[22px] border border-white/80 bg-white/65 px-3.5 pb-0 pt-3 shadow-[0_20px_45px_-25px_rgba(0,0,0,.28)] sm:my-6 sm:px-6 lg:my-7">
                <PipRobot
                  mood={mood}
                  passwordFocused={passwordFocused}
                  passwordVisible={passwordVisible}
                  gaze={gaze}
                />
                <div className="-mt-1 flex justify-center pb-4">
                  <span className="rounded-full border border-black/10 bg-white/80 px-3 py-1 font-[Geist_Mono] text-[9px] tracking-widest text-[#55565a]">
                    PIP // {mood === "loading"
                      ? "VERIFYING"
                      : passwordFocused
                        ? "PRIVACY SHIELD"
                        : mood === "error"
                          ? "CHECK DETAILS"
                          : "READY"}
                  </span>
                </div>
              </div>
              <ul className="space-y-2.5 border-t border-black/10 pt-4 text-xs text-[#55565a]">
                <li className="flex gap-3">
                  <span className="font-[Geist_Mono] text-[10px] text-[#96948d]">
                    01 /
                  </span>
                  Express checkout
                </li>
                <li className="flex gap-3">
                  <span className="font-[Geist_Mono] text-[10px] text-[#96948d]">
                    02 /
                  </span>
                  Saved wishlist
                </li>
                <li className="flex gap-3">
                  <span className="font-[Geist_Mono] text-[10px] text-[#96948d]">
                    03 /
                  </span>
                  Live order tracking
                </li>
              </ul>
            </aside>

            <section className="min-w-0 bg-white p-5 sm:p-8 lg:p-16">
              <div className="sticky top-0 z-30 -mx-5 mb-4 border-b border-black/5 bg-[#F7F6F3]/95 pt-4 pb-1 backdrop-blur-xs sm:-mx-8 lg:hidden">
                <PipRobot
                  mood={mood}
                  passwordFocused={passwordFocused}
                  passwordVisible={passwordVisible}
                  gaze={gaze}
                  compact
                />
              </div>

              <nav
                className="mb-6 flex rounded-full bg-[#F3F2EE] p-1 text-center text-xs font-semibold sm:mb-8"
                aria-label="Account access"
              >
                <Link
                  to="/login"
                  state={location.state}
                  className={`${accountTabClassName} text-[#74787C] transition-colors hover:text-[#1A1A1A]`}
                >
                  Sign In
                </Link>
                <span
                  aria-current="page"
                  className={`${accountTabClassName} bg-white text-[#1A1A1A] shadow-sm`}
                >
                  Create Account
                </span>
              </nav>

              <header className="mb-6">
                <p className="mb-2 font-[Geist_Mono] text-[10px] tracking-[0.22em] text-neutral-400">
                  ROISER MEMBER PORTAL
                </p>
                <h1 className="font-Jost text-3xl font-semibold tracking-tight text-[#151515] sm:text-4xl">
                  Create account
                </h1>
                <p className="mt-1 text-sm text-[#74787C]">
                  Join Roiser for a more considered shopping experience.
                </p>
              </header>

              {authError && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700"
                >
                  {authError}
                </div>
              )}

              <form
                onSubmit={handleSubmit(onSubmit, () => setMood("error"))}
                className="space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    {...nameRegistration}
                    onFocus={() => setMood("typing")}
                    onPointerMove={trackGaze}
                    onChange={(event) => {
                      nameRegistration.onChange(event);
                      trackGaze(event);
                    }}
                    placeholder="Your name"
                    className={`h-13 w-full min-w-0 rounded-2xl border px-5 text-base outline-none transition focus:bg-white focus:ring-4 focus:ring-black/4 lg:text-sm ${
                      errors.name
                        ? "animate-[auth-field-shake_.24s_ease-in-out] border-[#D93F44] bg-[#FFF0EF]"
                        : "border-transparent bg-[#F3F2EE] focus:border-[#151515]"
                    }`}
                  />
                  {errors.name && (
                    <span className="mt-1 block text-xs text-red-600">
                      {errors.name.message}
                    </span>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    {...emailRegistration}
                    onFocus={() => setMood("typing")}
                    onPointerMove={trackGaze}
                    onChange={(event) => {
                      emailRegistration.onChange(event);
                      trackGaze(event);
                    }}
                    placeholder="name@example.com"
                    className={`h-13 w-full min-w-0 rounded-2xl border px-5 text-base outline-none transition focus:bg-white focus:ring-4 focus:ring-black/4 lg:text-sm ${
                      errors.email
                        ? "animate-[auth-field-shake_.24s_ease-in-out] border-[#D93F44] bg-[#FFF0EF]"
                        : "border-transparent bg-[#F3F2EE] focus:border-[#151515]"
                    }`}
                  />
                  {errors.email && (
                    <span className="mt-1 block text-xs text-red-600">
                      {errors.email.message}
                    </span>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">
                    Create Password *
                  </label>
                  <div className="relative">
                    <input
                      type={passwordVisible ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      {...passwordRegistration}
                      onFocus={() => {
                        setPasswordFocused(true);
                        setMood("idle");
                      }}
                      onBlur={() => setPasswordFocused(false)}
                      onChange={(event) =>
                        passwordRegistration.onChange(event)
                      }
                      placeholder="At least 6 characters"
                      className={[
                        "h-13 w-full min-w-0 rounded-2xl border bg-[#F3F2EE]",
                        "py-0 pl-5 pr-20 text-base outline-none transition",
                        "focus:border-[#151515] focus:bg-white focus:ring-4",
                        "focus:ring-black/4 lg:text-sm",
                        errors.password
                          ? "animate-[auth-field-shake_.24s_ease-in-out] border-[#D93F44] bg-[#FFF0EF]"
                          : "border-transparent",
                      ].join(" ")}
                    />
                    <button
                      type="button"
                      aria-label={passwordVisible ? "Hide password" : "Show password"}
                      onClick={() => setPasswordVisible((visible) => !visible)}
                      className="absolute inset-y-0 right-4 text-xs font-semibold text-[#74787C] hover:text-[#E53E3E]"
                    >
                      {passwordVisible ? "Hide" : "Show"}
                    </button>
                  </div>
                  {errors.password && (
                    <span className="mt-1 block text-xs text-red-600">
                      {errors.password.message}
                    </span>
                  )}
                  <div
                    className="mt-2 flex items-center gap-2"
                    aria-live="polite"
                    aria-label={`Password strength ${passwordStrength} of 3`}
                  >
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#ECEBE6]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${strengthColor}`}
                        style={{ width: `${passwordStrength * 33.33}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-[#74787C]">
                      {passwordValue
                        ? ["", "Weak", "Good", "Strong"][passwordStrength]
                        : "Password strength"}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="terms"
                    {...register("acceptTerms", {
                      required: "You must accept the terms",
                    })}
                    className="mt-0.5 cursor-pointer accent-[#E53E3E]"
                  />
                  <label
                    htmlFor="terms"
                    className="text-xs leading-tight text-[#74787C]"
                  >
                    I agree to the{" "}
                    <Link to="/about" className="text-[#E53E3E] underline">
                      Terms of Service
                    </Link>{" "}
                    and Privacy Policy.
                  </label>
                </div>
                {errors.acceptTerms && (
                  <span className="block text-xs text-red-600">
                    {errors.acceptTerms.message}
                  </span>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="secondary"
                  size="md"
                  className={submitButtonClassName}
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center gap-2">
                      <i className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Creating account...
                    </span>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs text-[#74787C]">
                Already a member?{" "}
                <Link
                  to="/login"
                  state={location.state}
                  className="font-semibold text-[#1A1A1A] underline underline-offset-4 hover:text-[#E53E3E]"
                >
                  Sign in
                </Link>
              </p>
            </section>
          </div>
        </Container>
      </main>
    </>
  );
};

export default Signup;
