import {
  ClerkProvider,
  Show,
  SignIn,
  UserButton,
  useAuth,
  useUser,
} from "@clerk/react";
import { dark } from "@clerk/ui/themes";
import type { ReactNode } from "react";

/**
 * The only module that knows about Clerk. Everything else asks it who the
 * current Scout is, what they may do, and for a token to call the API with.
 *
 * Browser tests replace this module with `tests/fake-identity.tsx`, so always
 * import it as `@/lib/identity`.
 */

export interface Scout {
  fullName: string | null;
  isAdmin: boolean;
}

export interface Identity {
  /** The signed-in Scout, or null when signed out or not yet known. */
  scout: Scout | null;
  isSignedIn: boolean;
  getToken: () => Promise<string | null>;
}

export function IdentityProvider({ children }: { children: ReactNode }) {
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

  if (!publishableKey) {
    throw new Error("Missing Publishable Key");
  }

  return (
    <ClerkProvider appearance={{ theme: dark }} publishableKey={publishableKey}>
      {children}
    </ClerkProvider>
  );
}

export function useIdentity(): Identity {
  const { userId, getToken } = useAuth();
  const { user } = useUser();

  return {
    scout: user
      ? {
          fullName: user.fullName,
          isAdmin: user.publicMetadata.role === "admin",
        }
      : null,
    isSignedIn: Boolean(userId),
    getToken,
  };
}

/** Renders its children only once the Scout is known to be signed in. */
export function SignedIn({ children }: { children: ReactNode }): ReactNode {
  return <Show when="signed-in">{children}</Show>;
}

/** Renders its children only once the visitor is known to be signed out. */
export function SignedOut({ children }: { children: ReactNode }): ReactNode {
  return <Show when="signed-out">{children}</Show>;
}

/** Clerk's own sign-in form. */
export function SignInForm() {
  return (
    <SignIn
      appearance={{
        elements: {
          footerAction: { display: "none" },
        },
      }}
      path="/login"
    />
  );
}

/** Clerk's own account menu. */
export function AccountButton() {
  return <UserButton />;
}
