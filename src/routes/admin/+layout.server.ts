import { redirect } from "@sveltejs/kit"
import { requireAdmin, supabaseAdmin } from "#lib/server/supabase.server"

export const load = async ({ locals }) => {
	const auth = await requireAdmin(locals)
	if ("status" in auth) redirect(303, auth.status === 401 ? "/auth" : "/")

	const { count } = await supabaseAdmin()
		.schema("profiles")
		.from("scripter_applications")
		.select("id", { count: "exact", head: true })
		.eq("status", "pending")
	return { pending: count ?? 0 }
}
