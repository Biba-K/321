import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return { id: String((session.user as any).id), role: (session.user as any).role ?? "user" };
}
