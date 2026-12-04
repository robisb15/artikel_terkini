import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const LARAVEL_API_URL =
  process.env.LARAVEL_API_URL || "http://127.0.0.1:8000/api";
const COOKIE_NAME = "sanctum_token";
const SESSION_MARKER_COOKIE = "has_session";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  try {
    if (token) {
      await fetch(`${LARAVEL_API_URL}/auth/logout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    }
  } finally {
    cookieStore.delete(COOKIE_NAME);
    cookieStore.delete(SESSION_MARKER_COOKIE);
  }

  return NextResponse.json(
    {
      statusResult: true,
      message: "Logout berhasil",
    },
    { status: 200 }
  );
}