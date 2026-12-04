"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function RegisterContent() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          password_confirmation: passwordConfirmation,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.statusResult === false) {
        setErrorMessage(data.message || "Registrasi gagal");
        if (data.errors) {
          setFieldErrors(data.errors);
        }
        setLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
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
              <h1 className="text-2xl font-bold">Daftar Akun Baru</h1>
              <p className="mt-1 text-sm text-base-content/70">
                Buat akun untuk mulai menulis dan mengelola artikel
              </p>
            </div>

            {errorMessage && (
              <div role="alert" className="alert alert-error text-sm">
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-2 space-y-3">
              <div className="form-control">
                <label className="label" htmlFor="name">
                  <span className="label-text font-medium">Nama</span>
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Nama lengkap"
                  className={`input input-bordered w-full ${
                    fieldErrors.name ? "input-error" : ""
                  }`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                {fieldErrors.name && (
                  <span className="mt-1 text-xs text-error">
                    {fieldErrors.name[0]}
                  </span>
                )}
              </div>

              <div className="form-control">
                <label className="label" htmlFor="reg-email">
                  <span className="label-text font-medium">Email</span>
                </label>
                <input
                  id="reg-email"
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
                  <span className="mt-1 text-xs text-error">
                    {fieldErrors.email[0]}
                  </span>
                )}
              </div>

              <div className="form-control">
                <label className="label" htmlFor="reg-password">
                  <span className="label-text font-medium">Password</span>
                </label>
                <input
                  id="reg-password"
                  type="password"
                  placeholder="Minimal 8 karakter"
                  className={`input input-bordered w-full ${
                    fieldErrors.password ? "input-error" : ""
                  }`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {fieldErrors.password && (
                  <span className="mt-1 text-xs text-error">
                    {fieldErrors.password[0]}
                  </span>
                )}
              </div>

              <div className="form-control">
                <label className="label" htmlFor="reg-password-confirmation">
                  <span className="label-text font-medium">Konfirmasi Password</span>
                </label>
                <input
                  id="reg-password-confirmation"
                  type="password"
                  placeholder="Ulangi password"
                  className="input input-bordered w-full"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                />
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
                      Mendaftar...
                    </>
                  ) : (
                    "Daftar"
                  )}
                </button>
              </div>
            </form>

            <div className="divider text-xs text-base-content/50">ATAU</div>

            <p className="text-center text-sm">
              Sudah punya akun?{" "}
              <Link href="/login" className="link link-primary font-medium">
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
function RegisterFallback() {
return (
  <div className="flex min-h-[60vh] items-center justify-center">
    <span className="loading loading-spinner loading-lg text-primary" />
  </div>
);
}
export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFallback />}>
      <RegisterContent />
    </Suspense>
  );
}