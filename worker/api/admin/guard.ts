import { staffEmail } from "../../_lib/access";
import { type Ctx, json } from "../../_lib/env";

/** Every /api/admin/* request must come from signed-in staff (Cloudflare Access). */
export const onRequest = async (ctx: Ctx) => {
  const email = await staffEmail(ctx.request, ctx.env);
  if (!email) return json({ error: "Sign in to the dashboard first." }, 401);
  ctx.data.email = email;
  return ctx.next();
};
