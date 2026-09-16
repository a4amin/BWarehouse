"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, HandHeart, LoaderCircle, Mail } from "lucide-react";
import { api } from "@/lib/client";
import type { User } from "@/lib/types";
export function SignIn() {
  const params = useSearchParams(),
    [email, setEmail] = useState(""),
    [name, setName] = useState(""),
    [role, setRole] = useState(
      params.get("role") === "seller" ? "seller" : "buyer",
    ),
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
        body: JSON.stringify({ email, name, role }),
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
            ? "/"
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
        <div className="eyebrow">WELCOME TO YOUR COMMUNITY</div>
        <h1>
          A good find.
          <br />A fresh start.
          <br />
          <span>A place to belong.</span>
        </h1>
        <p>
          Give useful things a new home and connect with the people around you.
        </p>
        <HandHeart size={55} strokeWidth={1} />
      </section>
      <section className="auth-form">
        <div>
          <div className="eyebrow red">BAKHTAR VIRTUAL WAREHOUSE</div>
          <h2 style={{ marginTop: 15 }}>
            {challenge ? "Check your inbox" : "Come on in."}
          </h2>
          <p className="muted">
            {challenge
              ? `We sent a six-digit code to ${email}. It expires in 10 minutes.`
              : "Sign in or create an account with your email. No password to remember."}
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
                    Buyer
                  </label>
                  <label className="role-option">
                    <input
                      type="radio"
                      name="role"
                      checked={role === "seller"}
                      onChange={() => setRole("seller")}
                    />{" "}
                    Seller
                  </label>
                </div>
              </fieldset>
              <p className="form-help" style={{ margin: 0 }}>
                Already have an account? Your existing account type will be
                kept. SuperAdmins sign in with their approved email.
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
                Your information is handled according to{" "}
                <a href="https://bakhtar.org.au/wp-content/uploads/2025/08/Bakhtar-Privacy-Policy-2025.pdf">
                  Bakhtar’s privacy policy
                </a>
                . Your email is shared with the other party when you make a
                purchase request.
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
