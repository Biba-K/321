import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { productId, quantity = 1 } = await req.json().catch(() => ({}));
  const pid = String(productId ?? "").trim();
  const q = Number(quantity);

  if (!pid || q <= 0) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const userId = String((session.user as any).id);

  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  const existing = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId: pid },
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { qty: existing.qty + q },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId: pid, qty: q },
    });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
