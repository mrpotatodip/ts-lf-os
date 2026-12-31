import { LoginSignOut } from "./login-sign-out";

export function LoginHome() {
  return (
    <main>
      <h1>Lynkfire Dashboard</h1>
      <a href="/db/content">Content</a> <a href="/db/page/upload-avatar-multi">Avatar</a>{" "}
      <a href="/db/page/upload-cover-multi">Cover</a> <a href="/db/page/about-me">About Me</a>{" "}
      <a href="/db/page/display-name">Display Name</a> <a href="/db/page/upload-background">Background</a>{" "}
      <a href="/db/page/styling-background-color">Styling</a> <a href="/db/page/screen">Screens</a>{" "}
      <a href="/db/page/theme">Themes</a> <a href="/db/web3/add-mallow">Mallow</a> <a href="/db/web3/add-drip">Drip</a>
      <LoginSignOut />
    </main>
  );
}
