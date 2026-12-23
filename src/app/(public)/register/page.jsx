import { Suspense } from "react";
import RegisterForm from "./component/RegisterForm";

export const metadata = {
  title: "Register | MediCare",
  description:
    "Create your free MediCare patient account to book doctor appointments online.",
};

export default function RegisterPage() {
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="app-container">
        {/* Suspense boundary required for useSearchParams in Next.js 16 */}
        <Suspense
          fallback={
            <div className="mx-auto h-128 max-w-5xl animate-pulse rounded-3xl border border-border bg-surface-muted" />
          }
        >
          <RegisterForm />
        </Suspense>
      </div>
    </section>
  );
}
