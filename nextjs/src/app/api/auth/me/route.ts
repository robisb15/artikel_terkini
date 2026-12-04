import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const LARAVEL_API_URL =
  process.env.LARAVEL_API_URL || "http://127.0.0.1:8000/api";
const COOKIE_NAME = "sanctum_token";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      { statusResult: false, message: "Belum login" },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(`${LARAVEL_API_URL}/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok) {
      cookieStore.delete(COOKIE_NAME);
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json(
      { statusResult: false, message: "Gagal mengambil data user" },
      { status: 500 }
    );
  }
}