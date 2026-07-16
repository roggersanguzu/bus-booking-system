import Link from "next/link";
import { ArrowLeft, ShieldX } from "lucide-react";
export default function Page() {
  return (
    <main className="auth-status-page">
      <section>
        <ShieldX />
        <span>ACCESS CONTROL</span>
        <h1>You do not have permission to open this area.</h1>
        <p>
          Sign in with an authorized operations account, or return to the public
          Bus Booking App.
        </p>
        <div>
          <Link className="button primary" href="/login">
            Sign in
          </Link>
          <Link className="button secondary" href="/">
            <ArrowLeft />
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
