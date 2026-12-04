import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { LogoMark } from "@/components/site/Logo";
import { adminConfigStatus, getAdminSession } from "@/lib/auth";

export const metadata = { title: "Sign in" };

/** Only allow redirects back into the admin. */
function safeNext(value) {
  const next = Array.isArray(value) ? value[0] : value;
  return typeof next === "string" && /^\/admin(\/|$|\?)/.test(next) && !next.startsWith("//") ? next : "/admin";
}

export default async function LoginPage({ searchParams }) {
  const next = safeNext((await searchParams).next);
  if (await getAdminSession()) redirect(next);
  const config = adminConfigStatus();
  return (
    <main className="a-login" id="main">
      <div className="a-login__card">
        <div className="a-brand a-brand--center">
          <LogoMark className="a-brand__mark" />
          <span>
            Bainama <small>Admin</small>
          </span>
        </div>
        <h1>Sign in</h1>
        {config.configured ? (
          <LoginForm next={next} />
        ) : (
          <div className="a-alert a-alert--warn">
            <p>
              <strong>Admin sign-in is not set up on this server.</strong>
            </p>
            <p>
              Set <code>BAINAMA_ADMIN_EMAIL</code>, <code>BAINAMA_ADMIN_PASSWORD_HASH</code> (from <code>npm run hash-password</code>) and{" "}
              <code>BAINAMA_ADMIN_SESSION_SECRET</code> in the environment, then restart. See the README.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
