"use client";

import Image from "next/image";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User } from "@/lib/type";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  function hasSessionMarker(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split("; ")
    .some((cookie) => cookie.startsWith("has_session=1"));
}

const loadUser = useCallback(async () => {
  if (!hasSessionMarker()) {
    setUser(null);
    setLoadingUser(false);
    return;
  }

  setLoadingUser(true);
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (!res.ok) {
      setUser(null);
      return;
    }
    const json = await res.json();
    setUser(json?.data?.user ?? json?.data ?? null);
  } catch {
    setUser(null);
  } finally {
    setLoadingUser(false);
  }
}, []);

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      if (!active) return;
      void loadUser();
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadUser, pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="navbar bg-base-100 shadow-sm px-5">
      <div className="navbar-start gap-2">
        <Link href="/" className="btn btn-ghost text-lg font-bold px-2">
          ArtikelTerkini
        </Link>
        <nav className="hidden md:flex items-center gap-1 ml-2">
          <Link
            href="/"
            className={`btn btn-sm btn-ghost ${pathname === "/" ? "btn-active" : ""}`}
          >
            Beranda
          </Link>
          <Link href="/posts" className="btn btn-sm btn-ghost">
            Jelajahi Artikel
          </Link>
          {user && (
            <>
              <Link href="/my-posts" className="btn btn-sm btn-ghost">
            Artikel Saya
          </Link>
            <Link
              href="/posts/create"
              className="btn btn-sm btn-primary"
            >
              Buat Artikel
            </Link>
            </>
          )}
        </nav>
      </div>

      <div className="navbar-end">
        {loadingUser ? (
          <span className="loading loading-spinner loading-sm" />
        ) : user ? (
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm">
              Halo, <strong className="font-semibold">{user.name}</strong>
            </span>
            <div className="flex gap-2">
              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="btn btn-ghost btn-circle avatar"
                >
                  <div className="w-10 rounded-full">
                    <Image
                      src="/assets/user.png"
                      alt="Avatar"
                      width={40}
                      height={40}
                    />
                  </div>
                </div>
                <ul
                  tabIndex={-1}
                  className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
                >
                  <li>
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-lg font-medium"> {user.name}</span>
                      <span className="text-sm font-mono text-base-content/70">
                        {user.email}
                      </span>
                    </div>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="btn btn-sm btn-outline btn-error"
                    >
                      {loggingOut ? (
                        <span className="loading loading-spinner loading-xs" />
                      ) : (
                        "Logout"
                      )}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/register" className="btn btn-sm btn-ghost">
              Daftar
            </Link>
            <Link href="/login" className="btn btn-sm btn-primary">
              Masuk
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
