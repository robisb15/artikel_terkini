"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginContent() {
 const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get("callbackUrl");

  const redirectTarget =
    rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
      ? rawCallback
      : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.statusResult === false) {
        setErrorMessage(data.message || "Email atau password salah");
        if (data.errors) {
          setFieldErrors(data.errors);
        }
        setLoading(false);
        return;
      }

      router.push(redirectTarget);
      router.refresh(); 
    } catch (err) {
      setErrorMessage("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-base-200 px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-4">
          <Link href="/" className="btn btn-ghost btn-sm gap-1 px-2">
            <span>←</span> Kembali ke Beranda
          </Link>
        </div>

        <div className="card border border-base-300 bg-base-100 shadow-xl">
          <div className="card-body">
            <div className="mb-2 text-center">
              <h1 className="text-2xl font-bold">Masuk ke Akun</h1>
              <p className="mt-1 text-sm text-base-content/70">
                Silakan login untuk mengelola artikel Anda
              </p>
            </div>

            {errorMessage && (
              <div role="alert" className="alert alert-error text-sm">
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-2 space-y-4">
              <div className="form-control">
                <label className="label" htmlFor="email">
                  <span className="label-text font-medium">Email</span>
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="nama@email.com"
                  className={`input input-bordered w-full ${
                    fieldErrors.email ? "input-error" : ""
                  }`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                {fieldErrors.email && (
                  <label className="label">
                    <span className="label-text-alt text-error">
                      {fieldErrors.email[0]}
                    </span>
                  </label>
                )}
              </div>

              <div className="form-control">
                <label className="label" htmlFor="password">
                  <span className="label-text font-medium">Password</span>
                </label>
                <div className="join w-full">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Masukkan password"
                    className={`input input-bordered join-item w-full ${
                      fieldErrors.password ? "input-error" : ""
                    }`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline join-item border-base-300"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? "Sembunyi" : "Lihat"}
                  </button>
                </div>
                {fieldErrors.password && (
                  <label className="label">
                    <span className="label-text-alt text-error">
                      {fieldErrors.password[0]}
                    </span>
                  </label>
                )}
              </div>

              <div className="form-control pt-2">
                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loading loading-spinner loading-sm" />
                      Memproses...
                    </>
                  ) : (
                    "Masuk"
                  )}
                </button>
              </div>
            </form>

            <div className="divider text-xs text-base-content/50">ATAU</div>

            <p className="text-center text-sm">
              Belum punya akun?{" "}
              <Link href="/register" className="link link-primary font-medium">
                Daftar sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
  
}
function LoginFallback() {
return (
  <div className="flex min-h-[60vh] items-center justify-center">
    <span className="loading loading-spinner loading-lg text-primary" />
  </div>
);
}
export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent />
    </Suspense>
  );
}