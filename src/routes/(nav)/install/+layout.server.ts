import { getRelease } from "#lib/server/release.server"

export const load = async ({ setHeaders }) => {
	setHeaders({ "cache-control": "no-store" })
	return { release: await getRelease() }
}
