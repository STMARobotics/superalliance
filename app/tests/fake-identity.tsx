import type { ReactNode } from "react";
import type { Identity, Scout } from "../src/lib/identity";

/**
 * Stands in for `@/lib/identity` in browser tests. Each test sets who is signed
 * in through `window.testScout` before the app starts; see `fixtures.ts`.
 */

declare global {
  interface Window {
    testScout?: Scout | null;
  }
}

export function IdentityProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useIdentity(): Identity {
  const scout = window.testScout ?? null;
  return {
    scout,
    isSignedIn: scout !== null,
    getToken: async () => (scout ? "test-token" : null),
  };
}

export function SignedIn({ children }: { children: ReactNode }): ReactNode {
  return useIdentity().isSignedIn ? <>{children}</> : null;
}

export function SignedOut({ children }: { children: ReactNode }): ReactNode {
  return useIdentity().isSignedIn ? null : <>{children}</>;
}

export function SignInForm() {
  return <h1>Fake sign-in form</h1>;
}

export function AccountButton() {
  return <button type="button">Fake account menu</button>;
}

// Fails type-checking if the fake drifts from the real module.
({
  IdentityProvider,
  useIdentity,
  SignedIn,
  SignedOut,
  SignInForm,
  AccountButton,
}) satisfies typeof import("../src/lib/identity");
