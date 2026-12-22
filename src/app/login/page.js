import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Login | MediCare",
  description: "Login to your MediCare Patient, Doctor, or Admin account.",
};

export default function LoginPage() {
  return (
    <section className="section-gap">
      <div className="app-container">
        <Suspense
          fallback={
            <div className="mx-auto h-96 w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface-muted" />
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}

