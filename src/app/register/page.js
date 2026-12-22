import { Suspense } from "react";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Register | MediCare",
  description: "Create a MediCare account to book doctor appointments online.",
};

export default function RegisterPage() {
  return (
    <section className="section-gap">
      <div className="app-container">
        <Suspense
          fallback={
            <div className="mx-auto h-112 w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface-muted" />
          }
        >
          <RegisterForm />
        </Suspense>
      </div>
    </section>
  );
}

