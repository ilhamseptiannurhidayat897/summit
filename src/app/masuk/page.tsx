import Link from "next/link";
import { LoginExperience } from "./login-experience";

export default function LoginPage() {
  return (
    <main className="auth-page">
      <LinkBrand />
      <LoginExperience />
      <p className="auth-tagline">Your Journey, Better Prepared.</p>
    </main>
  );
}

function LinkBrand() {
  return (
    <Link className="auth-brand" href="/" aria-label="SUMMIT, kembali ke halaman awal">
      <span aria-hidden="true">▲</span> SUMMIT
    </Link>
  );
}




