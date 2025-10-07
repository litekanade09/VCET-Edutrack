import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/database";
import { signJwt, JWT_COOKIE_NAME } from "@/lib/auth";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email: string = (body.email || "").trim().toLowerCase();
    const password: string = body.password || "";

    const rows: any[] = await executeQuery(
      "SELECT student_ID, Email, password_hash FROM students WHERE Email = ?",
      [email]
    );
    if (!rows?.length) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

    const token = await signJwt({ sub: email, role: "student", studentId: user.student_ID });

    const response = NextResponse.json({ success: true });
    response.cookies.set(JWT_COOKIE_NAME, token, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.set("role", "student", {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Login failed" }, { status: 500 });
  }
}
