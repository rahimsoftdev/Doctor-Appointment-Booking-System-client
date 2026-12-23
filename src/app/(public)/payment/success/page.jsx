import { Suspense } from "react";
import PaymentSuccessVerifier from "./component/PaymentSuccessVerifier";

export const metadata = {
  title: "Payment Confirmation | MediCare",
  description: "Verify your Stripe payment and confirm your doctor appointment.",
};

export default function PaymentSuccessPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="app-container">
        <Suspense
          fallback={
            <div className="mx-auto h-72 max-w-xl animate-pulse rounded-3xl border border-border bg-surface-muted" />
          }
        >
          <PaymentSuccessVerifier />
        </Suspense>
      </div>
    </section>
  );
}
