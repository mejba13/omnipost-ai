import { getAuth } from "@omnipost/auth";

/**
 * Better Auth catch-all handler (FR-01). `getAuth()` is resolved at request
 * time so the build never needs a live DATABASE_URL.
 */
const handler = (req: Request): Promise<Response> => getAuth().handler(req);

export { handler as GET, handler as POST };
