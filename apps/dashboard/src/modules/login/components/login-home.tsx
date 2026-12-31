import { LoginSignOut } from "./login-sign-out";

export function LoginHome() {
  return (
    <main>
      <h1>Lynkfire Dashboard</h1>
      <a href="/db/content">Content</a>
      <LoginSignOut />
    </main>
  );
}
