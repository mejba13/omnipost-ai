"use client";
import { useRouter } from "next/navigation";
import { Button } from "@omnipost/ui";
import { signOut } from "@/lib/auth-client";
import { LogOutIcon } from "@/components/ui";

export function SignOutButton() {
  const router = useRouter();
  return (
    <Button
      variant="secondary"
      size="sm"
      className="w-full justify-center gap-2"
      onClick={async () => {
        await signOut();
        router.push("/sign-in");
      }}
    >
      <LogOutIcon className="size-4" />
      Sign out
    </Button>
  );
}
