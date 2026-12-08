"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, HandHeart, LoaderCircle, Mail } from "lucide-react";
import { api } from "@/lib/client";
import type { User } from "@/lib/types";
export function SignIn() {
  const params = useSearchParams();
  const joiningAsDonor = ["donor", "seller"].includes(params.get("role") || "");
  const [mode, setMode] = useState(joiningAsDonor ? "register" : "sign-in"),
    [email, setEmail] = useState(""),
    [name, setName] = useState(""),
    [role, setRole] = useState(joiningAsDonor ? "seller" : "buyer"),
    [challenge, setChallenge] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api<{ challengeId: string }>("/api/auth/request", {
        method: "POST",
        body: JSON.stringify(
          mode === "register" ? { email, mode, name, role } : { email, mode },
        ),
      });
      setChallenge(data.challengeId);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api<{ user: User }>("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify({ challengeId: challenge, code }),
      });
      const next = params.get("next");
      window.location.href =
        next && /^\/(?!\/)[a-zA-Z0-9/?=&_%.-]*$/.test(next)
          ? next
          : data.user.role === "buyer"
            ? "/receive"
            : "/dashboard";
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main id="main" className="auth-shell">
      <section className="auth-story">
        <div className="eyebrow">
          Welcome to the Bakhtar Community Warehouse
        </div>
        <h1>
          Practical support.
          <br />
          Community care.
          <br />
          <span>Lasting impact.</span>
        </h1>
        <p>
          Providing donated furniture, household goods, clothing and essential
          resources to individuals and families in need.
        </p>
        <HandHeart size={55} strokeWidth={1} />
      </section>
      <section className="auth-form">
        <div>
          <h2 style={{ marginTop: 15 }}>
            {challenge ? "Check your inbox" : "Register or sign in"}
          </h2>
          <p className="muted">
            {challenge
              ? mode === "sign-in"
                ? `If ${email} is registered, you’ll receive a six-digit code. It expires in 10 minutes.`
                : `We sent a six-digit code to ${email}. It expires in 10 minutes.`
              : "Access donated resources, request support, or help others through sharing. Creating an account helps us connect community members with the resources and assistance they need."}
          </p>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          {challenge ? (
            <form className="form-stack" onSubmit={verify}>
              <label className="field">
                Sign-in code
                <input
                  className="otp-input"
                  aria-label="Sign-in code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  required
                  autoFocus
                />
              </label>
              <button className="button button-primary" disabled={busy}>
                {busy ? <LoaderCircle className="spin" size={17} /> : null}{" "}
                Verify and sign in <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="text-link"
                disabled={busy}
                onClick={() => {
                  setChallenge("");
                  setCode("");
                  setError("");
                }}
              >
                Use another email or request a new code
              </button>
            </form>
          ) : (
            <form className="form-stack" onSubmit={requestCode}>
              <div
                className="role-options"
                aria-label="Account action"
                role="group"
              >
                <button
                  type="button"
                  className={`button ${mode === "sign-in" ? "button-navy" : "button-outline"}`}
                  aria-pressed={mode === "sign-in"}
                  disabled={busy}
                  onClick={() => {
                    setMode("sign-in");
                    setError("");
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={`button ${mode === "register" ? "button-navy" : "button-outline"}`}
                  aria-pressed={mode === "register"}
                  disabled={busy}
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                >
                  Register
                </button>
              </div>
              {mode === "register" && (
                <label className="field">
                  Your name
                  <input
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="First and last name"
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </label>
              )}
              <label className="field">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  maxLength={254}
                  required
                />
              </label>
              {mode === "register" && (
                <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend className="field" style={{ marginBottom: 8 }}>
                    I’m joining as a
                  </legend>
                  <div className="role-options">
                    <label className="role-option">
                      <input
                        type="radio"
                        name="role"
                        checked={role === "buyer"}
                        onChange={() => setRole("buyer")}
                      />{" "}
                      Receiver
                    </label>
                    <label className="role-option">
                      <input
                        type="radio"
                        name="role"
                        checked={role === "seller"}
                        onChange={() => setRole("seller")}
                      />{" "}
                      Donor
                    </label>
                  </div>
                </fieldset>
              )}
              <p className="form-help" style={{ margin: 0 }}>
                {mode === "register"
                  ? "Already registered? Simply sign in using your email address."
                  : "Enter your registered email address to receive a sign-in code."}
              </p>
              <button className="button button-primary" disabled={busy}>
                {busy ? (
                  <LoaderCircle className="spin" size={17} />
                ) : (
                  <Mail size={16} />
                )}{" "}
                Send sign-in code <ArrowRight size={16} />
              </button>
              <p className="form-help">
                We respect your privacy and handle personal information in
                accordance with{" "}
                <a href="https://bakhtar.org.au/wp-content/uploads/2025/08/Bakhtar-Privacy-Policy-2025.pdf">
                  Bakhtar’s privacy policy
                </a>
                . Your contact details may be shared when necessary to
                coordinate the collection or delivery of donated items.
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
