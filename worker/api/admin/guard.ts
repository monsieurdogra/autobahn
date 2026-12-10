import { currentStaff } from "../../_lib/auth";
import { type Ctx, json } from "../../_lib/env";

/** Every /api/admin/* request must come from signed-in staff, and changes only from this site's own pages. */
export const onRequest = async (ctx: Ctx) => {
  const staff = await currentStaff(ctx.request, ctx.env);
  if (!staff) return json({ error: "Sign in to the dashboard first." }, 401);
  const origin = ctx.request.headers.get("origin");
  if (ctx.request.method !== "GET" && origin && origin !== new URL(ctx.request.url).origin) return json({ error: "Not allowed." }, 403);
  ctx.data.email = staff.email;
  ctx.data.name = staff.name;
  ctx.data.role = staff.role;
  return ctx.next();
};
