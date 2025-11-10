import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import LogoutBtn from "./LogoutBtn";

export default async function Nav() {
  const session = await getServerSession(authOptions);

  return (
    <nav style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #eee" }}>
      <Link href="/">Главная</Link>
      <Link href="/products">Продукты</Link>
      <Link href="/admin">Админ</Link>

      <div style={{ marginLeft: "auto" }}>
        {session?.user ? (
          <>
            <span style={{ marginRight: 8 }}>
              {session.user.email} ({(session.user as any).role})
            </span>
            <LogoutBtn />
          </>
        ) : (
          <Link href="/auth">Войти</Link>
        )}
      </div>
    </nav>
  );
}
