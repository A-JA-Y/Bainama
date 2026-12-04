"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm({ next }) {
  const router = useRouter();
  const [state, setState] = useState({ busy: false, error: "" });

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setState({ busy: true, error: "" });
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: data.email, password: data.password }),
    }).catch(() => null);
    const result = (await response?.json().catch(() => ({}))) || {};
    if (!response?.ok) {
      setState({ busy: false, error: result.error || "Could not sign in. Check your connection." });
      return;
    }
    router.replace(next);
    router.refresh();
  }

  return (
    <form className="a-login__form" onSubmit={submit}>
      {state.error ? (
        <p className="a-alert a-alert--error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="a-field a-field--wide">
        <label htmlFor="login-email">Email</label>
        <input id="login-email" name="email" type="email" autoComplete="username" required />
      </div>
      <div className="a-field a-field--wide">
        <label htmlFor="login-password">Password</label>
        <input id="login-password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <button type="submit" className="a-btn a-btn--primary a-btn--block" disabled={state.busy}>
        {state.busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
