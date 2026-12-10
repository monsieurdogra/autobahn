import { everything, getSetting, publishState } from "../../_lib/db";
import { type Ctx, json } from "../../_lib/env";

/** GET /api/admin/state: everything the dashboard shows, plus who is signed in and whether there is anything to publish. */
export const onRequestGet = async ({ env, data }: Ctx) => {
  const [all, settings, assistant, publish] = await Promise.all([
    everything(env.DB), getSetting(env.DB, "settings"), getSetting(env.DB, "assistant"), publishState(env.DB),
  ]);
  return json({
    user: data.email,
    name: data.name,
    role: data.role,
    deploy: !!env.DEPLOY_HOOK_URL,
    publish,
    state: {
      vehicles: all.vehicle ?? [], drives: all.drive ?? [], sells: all.sell ?? [], enquiries: all.enquiry ?? [],
      reviews: all.review ?? [], faqs: all.faq ?? [], settings, assistant,
    },
  });
};
