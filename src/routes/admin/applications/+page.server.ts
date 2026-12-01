import { fail, redirect, type RequestEvent } from "@sveltejs/kit"
import { markStale } from "#lib/server/scripts.server"
import { usernames } from "#lib/server/admin.server"
import { errorRef, requireAdmin, supabaseAdmin } from "#lib/server/supabase.server"

export const load = async ({ locals }) => {
	const auth = await requireAdmin(locals)
	if ("status" in auth) redirect(303, auth.status === 401 ? "/auth" : "/")

	const admin = supabaseAdmin()
	const [{ data: pending }, { data: rules }] = await Promise.all([
		admin
			.schema("profiles")
			.from("scripter_applications")
			.select("id, user_id, message, created_at")
			.eq("status", "pending")
			.order("id")
			.limit(50),
		admin.schema("scripts").from("config").select("scripter_min_users").single()
	])

	const name = await usernames((pending ?? []).map((row) => row.user_id))
	const minUsers = rules?.scripter_min_users ?? 0
	const applications = await Promise.all(
		(pending ?? []).map(async (row) => {
			const { data: progress } = await admin
				.schema("profiles")
				.rpc("scripter_progress", { p_user: row.user_id })
			const scripts = progress ?? []
			return {
				...row,
				user: name(row.user_id),
				scripts: scripts.length,
				qualifying: scripts.filter((p) => p.users >= minUsers).length,
				users: scripts.reduce((sum, p) => sum + p.users, 0)
			}
		})
	)

	return { applications }
}

async function decide(approve: boolean, { request, locals }: RequestEvent) {
	const auth = await requireAdmin(locals)
	if ("status" in auth) return fail(auth.status, { message: auth.message })

	const data = await request.formData()
	const id = Number(data.get("application"))
	const reason = String(data.get("reason") ?? "").trim()
	if (!Number.isSafeInteger(id) || id <= 0) return fail(400, { message: "Pick an application." })
	if (!approve && !reason) return fail(400, { message: "A reason is required to reject." })
	if (reason.length > 500) return fail(400, { message: "Keep the reason under 500 characters." })

	const { error: err } = await supabaseAdmin().schema("profiles").rpc("decide_scripter_application", {
		p_admin: auth.user.id,
		p_application: id,
		p_approve: approve,
		p_reason: reason
	})
	if (err?.code === "P0002") return fail(404, { message: "That application was already decided." })
	if (err?.code === "55000")
		return fail(409, { message: "The applicant is no longer an unbanned contributor." })
	if (err) return fail(500, { message: errorRef("Could not decide the application", err) })
	if (approve) markStale()

	console.log(`Admin ${auth.user.id} ${approve ? "approved" : "rejected"} scripter application ${id}`)
	return {
		message: approve ? "Approved: they are a scripter now." : "Rejected.",
		ok: true
	}
}

export const actions = {
	approve: (event) => decide(true, event),
	reject: (event) => decide(false, event)
}
