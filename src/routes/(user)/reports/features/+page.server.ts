import { listReports } from "#lib/server/reports"

export const load = ({ url, locals }) => listReports(url, locals, "feature")
