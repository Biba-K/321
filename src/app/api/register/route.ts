// src/app/api/register/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

function bad(status: number, msg: string) {
  return NextResponse.json({ error: msg }, { status });
}

export async function POST(req: Request) {
  try {
    const ctype = (req.headers.get("content-type") || "").toLowerCase();
    let email = "", password = "", name: string | null = null;

    if (ctype.includes("application/json")) {
      const text = await req.text();
      let body: any = {};
      try { body = JSON.parse(text || "{}"); } catch { return bad(400, "Invalid JSON"); }
      email = String(body?.email ?? "").toLowerCase().trim();
      password = String(body?.password ?? "");
      name = body?.name ? String(body.name).trim() : null;
    } else if (ctype.includes("application/x-www-form-urlencoded") || ctype.includes("multipart/form-data")) {
      const form = await req.formData();
      email = String(form.get("email") ?? "").toLowerCase().trim();
      password = String(form.get("password") ?? "");
      const n = form.get("name"); name = n ? String(n) : null;
    } else {
      const text = await req.text();
      try {
        const body = JSON.parse(text || "{}");
        email = String(body?.email ?? "").toLowerCase().trim();
        password = String(body?.password ?? "");
        name = body?.name ? String(body.name).trim() : null;
      } catch { return bad(400, "Unsupported Content-Type"); }
    }

    if (!email || !password) return bad(400, "Email и пароль обязательны");
    if (password.length < 6) return bad(400, "Пароль должен быть ≥ 6 символов");

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return bad(409, "Пользователь уже существует");

    // using enum Role in Prisma schema; no separate Role model

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: { email, name, password: passwordHash },
    });

    return NextResponse.json(
      { id: user.id, email: user.email, role: "user" },
      { status: 201 }
    );
  } catch (err) {
    console.error("register error:", err);
    return bad(500, "Server error");
  }
}
