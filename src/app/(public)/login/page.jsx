import { Suspense } from "react";
import LoginForm from "./component/LoginForm";

export const metadata = {
  title: "Login | MediCare",
  description: "Sign in to your MediCare account to book and manage doctor appointments.",
};

export default function LoginPage() {
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="app-container">
        {/* Suspense boundary required for useSearchParams in Next.js 16 */}
        <Suspense
          fallback={
            <div className="mx-auto h-112 max-w-5xl animate-pulse rounded-3xl border border-border bg-surface-muted" />
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
