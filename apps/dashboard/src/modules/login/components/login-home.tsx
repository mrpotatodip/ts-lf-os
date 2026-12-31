import { LoginSignOut } from "./login-sign-out";

export function LoginHome() {
  return (
    <main>
      <h1>Lynkfire Dashboard</h1>
      <a href="/db/content">Content</a> <a href="/db/page/upload-avatar-multi">Avatar</a>{" "}
      <a href="/db/page/upload-cover-multi">Cover</a> <a href="/db/page/about-me">About Me</a>{" "}
      <a href="/db/page/display-name">Display Name</a> <a href="/db/page/upload-background">Background</a>{" "}
      <a href="/db/page/styling-background-color">Styling</a> <a href="/db/page/screen">Screens</a>{" "}
      <a href="/db/page/theme">Themes</a> <a href="/db/web3/add-mallow">Mallow</a> <a href="/db/web3/add-drip">Drip</a>{" "}
      <a href="/db/pro/upload-logo">Logo</a> <a href="/db/pro/upload-favicon">Favicon</a>{" "}
      <a href="/db/pro/meta-tags">Page details</a> <a href="/db/pro/fonts-username">Username Font</a>{" "}
      <a href="/db/pro/fonts-bio">Bio Font</a> <a href="/db/pro/fonts-links">Links Font</a>{" "}
      <a href="/db/pro/google-analytics-4">Google Analytics 4</a> <a href="/db/pro/add-profile">Add Page</a>
      <LoginSignOut />
    </main>
  );
}
