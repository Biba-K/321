import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-server";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cart = await prisma.cart.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  const totalCents = cart.items.reduce(
    (sum, item) => sum + Number(item.product.priceCents) * Number(item.qty),
    0
  );

  return NextResponse.json({ ...cart, totalCents });
}
