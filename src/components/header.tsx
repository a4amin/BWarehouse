"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  Heart,
  Mail,
  Phone,
  Bell,
  Menu,
  X,
  UserRound,
  LogOut,
} from "lucide-react";
import type { User } from "@/lib/types";
import { api } from "@/lib/client";
export function Header({ user }: { user: User | null }) {
  const pathname = usePathname();
  const navigation = [
    { href: "/donate", label: "Donate" },
    { href: "/receive", label: "Receive" },
    { href: "/how-it-works", label: "How it works" },
  ];
  const [open, setOpen] = useState(false),
    [error, setError] = useState("");
  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
      window.location.href = "/";
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <div className="topbar">
        <div className="shell topbar-inner">
          <span>A community connected. A little further, together.</span>
          <div>
            <a href="mailto:info@bakhtar.org.au">
              <Mail size={13} /> info@bakhtar.org.au
            </a>
            <a href="tel:0397032555">
              <Phone size={13} /> (03) 9703 2555
            </a>
            <a href="https://bakhtar.org.au">
              Visit Bakhtar <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
      <header className="header">
        <div className="shell header-inner">
          <Link
            href="/"
            className="brand"
            aria-label="Bakhtar Online Warehouse home"
          >
            <img src="/bakhtar-logo.png" alt="Bakhtar Community Organisation" />
            <span className="brand-divider" />
            <span>
              Bakhtar Online
              <br />
              <strong>Warehouse</strong>
            </span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
            <a href="https://bakhtar.org.au/about-us/">
              About Bakhtar <ArrowUpRight size={12} />
            </a>
          </nav>
          <div className="header-actions">
            <Link
              className="icon-button saved-header"
              href="/saved"
              aria-label="Saved items"
            >
              <Heart size={20} />
            </Link>
            {user && (
              <Link
                className="icon-button"
                href="/notifications"
                aria-label="Notifications"
              >
                <Bell size={20} />
              </Link>
            )}
            <Link
              className="account-link"
              href={user ? "/dashboard" : "/sign-in"}
            >
              <UserRound size={18} />
              <span>{user ? user.name.split(" ")[0] : "Sign in"}</span>
            </Link>
            <button
              className="icon-button mobile-menu"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {navigation.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
            <Link href="/saved" onClick={() => setOpen(false)}>
              Saved items
            </Link>
            {user && (
              <button onClick={logout}>
                <LogOut size={16} /> Sign out
              </button>
            )}
          </nav>
        )}
      </header>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
