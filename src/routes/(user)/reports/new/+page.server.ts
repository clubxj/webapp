import { fail, redirect } from "@sveltejs/kit"
import { isReportKind, isReportTarget } from "#lib/feedback"
import { errorRef } from "#lib/server/supabase.server"
import { UUID } from "#lib/utils"

const MAX_DESCRIPTION = 2000

export const load = async ({ url, locals: { user, supabaseServer } }) => {
	if (!user) redirect(303, "/auth")

	const scriptParam = url.searchParams.get("script")
	const kindParam = url.searchParams.get("kind")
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

	return { script, kind: isReportKind(kindParam) ? kindParam : script ? "feature" : "bug" }
}

const REFUSALS: Record<string, string> = {
	"22023":
		"Report bugs in scripts, the SDK and the client from the loader's feedback page, which sends the run's log.",
	"23514": "Describe the problem or the feature.",
	"54000": "You've sent 5 reports in the last hour. Try again later.",
	"42501": "This account can't send reports.",
	P0002: "That script wasn't found."
}

export const actions = {
	default: async ({ request, locals: { user, supabaseServer } }) => {
		if (!user) return fail(401, { message: "You need to login." })
		const form = await request.formData()
		const kind = form.get("kind")
		const target = form.get("target")
		const script = String(form.get("script") ?? "")
		const description = String(form.get("description") ?? "").trim()

		if (!isReportKind(kind) || !isReportTarget(target))
			return fail(400, { message: "Pick a kind and a target." })
		if (target === "script" && !UUID.test(script)) return fail(400, { message: "Pick a script." })
		if (!description) return fail(400, { message: REFUSALS["23514"] })
		if (description.length > MAX_DESCRIPTION)
			return fail(400, { message: `Keep it under ${MAX_DESCRIPTION} characters.` })

		const { data, error: err } = await supabaseServer.schema("feedback").rpc("submit_report", {
			p_kind: kind,
			p_target: target,
			p_description: description,
			p_script: target === "script" ? script : undefined
		})
		if (err?.code && REFUSALS[err.code]) return fail(400, { message: REFUSALS[err.code] })
		if (err) return fail(500, { message: errorRef("Could not send the report", err) })
		redirect(303, `/reports/${data}`)
	}
}
