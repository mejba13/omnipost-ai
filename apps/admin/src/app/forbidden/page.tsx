import { Card, CardHeader, CardTitle, CardDescription } from "@omnipost/ui";
import { SignOutButton } from "@/components/sign-out-button";

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <Card className="max-w-md text-center">
        <CardHeader>
          <CardTitle>Admin access required</CardTitle>
          <CardDescription>
            Your account doesn’t have the <code>admin</code> role. Ask an administrator to grant
            access, then sign in again.
          </CardDescription>
        </CardHeader>
        <div className="flex justify-center">
          <SignOutButton />
        </div>
      </Card>
    </main>
  );
}
