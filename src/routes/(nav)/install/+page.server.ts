import { redirect } from "@sveltejs/kit"

export const load = ({ request, setHeaders }) => {
	setHeaders({ vary: "user-agent" })
	const userAgent = request.headers.get("user-agent") ?? ""
	const linux = /Linux/.test(userAgent) && !/Android/.test(userAgent)
	redirect(307, linux ? "/install/linux" : "/install/windows")
}
