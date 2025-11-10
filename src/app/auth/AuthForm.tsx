"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register") {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Ошибка регистрации");
        return;
      }
    }

    startTransition(async () => {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.push("/"); // куда вести после входа
      router.refresh();
    });
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: 24, border: "1px solid #eee", borderRadius: 12 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button
          onClick={() => setMode("login")}
          style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "1px solid #ccc", background: mode==="login"?"#f5f5f5":"#fff" }}
        >
          Вход
        </button>
        <button
          onClick={() => setMode("register")}
          style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "1px solid #ccc", background: mode==="register"?"#f5f5f5":"#fff" }}
        >
          Регистрация
        </button>
      </div>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        {mode === "register" && (
          <div>
            <label>Имя</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя"
                   style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #ccc" }}/>
          </div>
        )}

        <div>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@mail.com"
                 style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #ccc" }} required/>
        </div>

        <div>
          <label>Пароль</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••"
                 style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #ccc" }} required/>
        </div>

        {error && <div style={{ color: "crimson", fontSize: 14 }}>{error}</div>}

        <button type="submit" disabled={pending}
                style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #222", background: "#111", color: "#fff" }}>
          {pending ? "Подождите..." : (mode === "login" ? "Войти" : "Зарегистрироваться")}
        </button>
      </form>
    </div>
  );
}
