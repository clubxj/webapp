import { redirect } from "@sveltejs/kit"
import { submitReport } from "#lib/server/reports"

export const load = ({ locals: { user } }) => {
	if (!user) redirect(303, "/auth")
}

export const actions = {
	default: async ({ request, locals }) => submitReport(locals, await request.formData(), "bug", "website")
}
