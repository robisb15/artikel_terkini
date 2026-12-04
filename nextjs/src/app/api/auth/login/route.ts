import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const LARAVEL_API_URL =
  process.env.LARAVEL_API_URL || "http://127.0.0.1:8000/api";
const COOKIE_NAME = "sanctum_token";
const SESSION_MARKER_COOKIE = "has_session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const laravelRes = await fetch(`${LARAVEL_API_URL}/auth/login`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await laravelRes.json();

    if (!laravelRes.ok || data.statusResult === false) {
      return NextResponse.json(data, { status: laravelRes.status });
    }

    const token =
      data?.data?.token ?? data?.token ?? data?.access_token ?? null;

    if (!token) {
      return NextResponse.json(
        {
          statusResult: false,
          message: "Token autentikasi tidak ditemukan pada respons server.",
        },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const cookieOptions = {
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    };

    cookieStore.set(COOKIE_NAME, token, {
      ...cookieOptions,
      httpOnly: true,
    });

    cookieStore.set(SESSION_MARKER_COOKIE, "1", {
      ...cookieOptions,
      httpOnly: false, 
    });

    return NextResponse.json(
      {
        statusResult: true,
        message: data.message || "Login berhasil",
        data: {
          user: data?.data?.user,
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { statusResult: false, message: "Gagal terhubung ke server" },
      { status: 500 }
    );
  }
}