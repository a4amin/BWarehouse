import { Suspense } from "react";
import { SignIn } from "@/components/sign-in";
export const metadata = { title: "Sign in" };
export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <main id="main" className="page-shell">
          Loading sign in…
        </main>
      }
    >
      <SignIn />
    </Suspense>
  );
}
