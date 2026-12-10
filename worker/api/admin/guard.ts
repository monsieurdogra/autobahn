import { currentUser } from "../../_lib/auth";
import { type Ctx, json } from "../../_lib/env";

/** Every /api/admin/* request must come from a signed-in browser, and changes only from this site's own pages. */
export const onRequest = async (ctx: Ctx) => {
  const email = await currentUser(ctx.request, ctx.env);
  if (!email) return json({ error: "Sign in to the dashboard first." }, 401);
  const origin = ctx.request.headers.get("origin");
  if (ctx.request.method !== "GET" && origin && origin !== new URL(ctx.request.url).origin) return json({ error: "Not allowed." }, 403);
  ctx.data.email = email;
  return ctx.next();
};
