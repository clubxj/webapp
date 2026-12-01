import { redirect } from "@sveltejs/kit"
import { isReportKind, isReportStatus, isReportTarget } from "#lib/feedback"
import { errorRef } from "#lib/server/supabase.server"
import { UUID } from "#lib/utils"

/** Row level security decides what the viewer sees: their own reports, those on their scripts, those assigned to them, or everything for tester+. */
export const load = async ({ url, locals: { user, supabaseServer } }) => {
	if (!user) redirect(303, "/auth")

	const params = url.searchParams
	const scriptParam = params.get("script")
	const script = scriptParam && UUID.test(scriptParam) ? scriptParam : null
	const kindParam = params.get("kind")
	const kind = isReportKind(kindParam) ? kindParam : null
	const targetParam = params.get("target")
	const target = isReportTarget(targetParam) ? targetParam : null
	const statusParam = params.get("status")
	const status = isReportStatus(statusParam) ? statusParam : null

	const { data, error: err } = await supabaseServer.schema("feedback").rpc("list_reports", {
		p_script: script ?? undefined,
		p_kind: kind ?? undefined,
		p_target: target ?? undefined,
		p_status: status ?? undefined
	})
	if (err) errorRef("Could not list the reports", err)

	return {
		reports: data ?? [],
		filter: { script, kind, target, status },
		scriptTitle: data?.find((r) => r.script_id === script)?.script_title ?? null
	}
}
