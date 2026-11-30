import { NextResponse } from "next/server";

import { requireAdmin } from "@/server/session";
import { isPrivateObjectKey, readLocalObject, servesUploadsLocally } from "@/server/storage";

export const dynamic = "force-dynamic";

/**
 * Serves uploads from the local R2 bucket during `next dev` and `yarn preview`.
 *
 * `.dev.vars` sets `R2_PUBLIC_BASE_URL=/r2-local`, because the simulated bucket
 * under `.wrangler/` has no public address of its own. Deployed, the base URL
 * is the bucket's r2.dev or custom domain, so this route answers 404.
 */
export async function GET(_request: Request, ctx: RouteContext<"/r2-local/[...key]">) {
  if (!(await servesUploadsLocally())) {
    return new NextResponse(null, { status: 404 });
  }

  const key = (await ctx.params).key.join("/");

  // CVs are personal data; the admin panel is the only place that links to them.
  if (isPrivateObjectKey(key)) {
    const auth = await requireAdmin();
    if (auth instanceof NextResponse) return auth;
  }

  return (await readLocalObject(key)) ?? new NextResponse(null, { status: 404 });
}
