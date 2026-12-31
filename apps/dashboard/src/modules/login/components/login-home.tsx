import { LoginSignOut } from "./login-sign-out";

export function LoginHome() {
  return (
    <main>
      <h1>Lynkfire Dashboard</h1>
      <a href="/db/content">Content</a> <a href="/db/page/upload-avatar-multi">Avatar</a>{" "}
      <a href="/db/page/upload-cover-multi">Cover</a>
      <LoginSignOut />
    </main>
  );
}
