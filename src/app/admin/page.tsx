// src/app/admin/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  // Не залогинен — на /auth
  if (!session) redirect("/auth");

  // Нет прав admin — на /auth (или на /)
  if ((session.user as any).role !== "admin") redirect("/auth");

  return (
    <main style={{ padding: 20 }}>
      <h1>Admin</h1>
      <pre>{JSON.stringify(session.user, null, 2)}</pre>
    </main>
  );
}
