import { getAuth } from "@omnipost/auth";

/** Better Auth catch-all for the admin app (shared DB / users with `app`). */
const handler = (req: Request): Promise<Response> => getAuth().handler(req);

export { handler as GET, handler as POST };
