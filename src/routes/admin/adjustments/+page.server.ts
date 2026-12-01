import { redirect } from "@sveltejs/kit"
import { adjustCredits, usernames } from "#lib/server/admin.server"
import { requireAdmin, supabaseAdmin } from "#lib/server/supabase.server"

export const load = async ({ locals }) => {
	const auth = await requireAdmin(locals)
	if ("status" in auth) redirect(303, auth.status === 401 ? "/auth" : "/")

	const { data: ledger } = await supabaseAdmin()
		.schema("payments")
		.from("credits_ledger")
		.select("id, user_id, amount, balance_after, note, granted_by, created_at")
		.eq("kind", "adjustment")
		.order("id", { ascending: false })
		.limit(50)

	const name = await usernames((ledger ?? []).flatMap((row) => [row.user_id, row.granted_by ?? []].flat()))
	return {
		adjustments: (ledger ?? []).map((row) => ({
			...row,
			user: name(row.user_id),
			admin: row.granted_by ? name(row.granted_by) : null
		}))
	}
}

export const actions = {
	adjust: adjustCredits
}
