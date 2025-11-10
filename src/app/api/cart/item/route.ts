import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

// PATCH { itemId, quantity }
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { itemId, quantity, qty } = await req.json().catch(() => ({}));
  const id = String(itemId ?? "").trim();
  const q = Number(quantity ?? qty);

  if (!id || Number.isNaN(q)) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  if (q <= 0) {
    await prisma.cartItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  }

  const updated = await prisma.cartItem.update({
    where: { id },
    data: { qty: q },
  });

  return NextResponse.json(updated);
}

// DELETE ?itemId=...
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = String(new URL(req.url).searchParams.get("itemId") ?? "").trim();
  if (!id) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  await prisma.cartItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
