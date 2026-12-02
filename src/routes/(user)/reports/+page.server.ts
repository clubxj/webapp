import { redirect } from "@sveltejs/kit"
import { KIND_PATHS } from "#lib/feedback"

export const load = ({ url }) => {
	redirect(307, `${KIND_PATHS.feature}${url.search}`)
}
