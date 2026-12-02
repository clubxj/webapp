import { fail, redirect } from "@sveltejs/kit"
import { isReportTarget } from "#lib/feedback"
import { submitReport } from "#lib/server/reports"
import { UUID } from "#lib/utils"

export const load = async ({ url, locals: { user, supabaseServer } }) => {
	if (!user) redirect(303, "/auth")

	const scriptParam = url.searchParams.get("script")
	const script =
		scriptParam && UUID.test(scriptParam)
			? ((
					await supabaseServer
						.schema("scripts")
						.from("scripts")
						.select("id, title")
						.eq("id", scriptParam)
						.maybeSingle()
				).data ?? null)
			: null

	return { script }
}

export const actions = {
	default: async ({ request, locals }) => {
		const form = await request.formData()
		const target = form.get("target")
		if (!isReportTarget(target)) return fail(400, { message: "Pick what it's about." })
		return submitReport(locals, form, "feature", target)
	}
}
