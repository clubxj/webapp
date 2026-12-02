import { Constants, type Database } from "#lib/types/supabase"

type Enums = Database["feedback"]["Enums"]
export type ReportStatus = Enums["report_status"]
export type ReportKind = Enums["report_kind"]
export type ReportTarget = Enums["report_target"]

/** `feedback.report_status`, in workflow order. */
export const REPORT_STATUSES = Constants.feedback.Enums.report_status
export const REPORT_KINDS = Constants.feedback.Enums.report_kind
export const REPORT_TARGETS = Constants.feedback.Enums.report_target

export const STATUS_LABELS: Record<ReportStatus, string> = {
	open: "open",
	in_progress: "in progress",
	resolved: "resolved",
	rejected: "rejected"
}

export const STATUS_COLORS: Record<ReportStatus, string> = {
	open: "var(--tn-yellow)",
	in_progress: "var(--tn-blue)",
	resolved: "var(--tn-green)",
	rejected: "var(--tn-comment)"
}

export const KIND_LABELS: Record<ReportKind, string> = {
	bug: "bug report",
	feature: "feature request"
}

export const KIND_PATHS: Record<ReportKind, string> = {
	bug: "/reports/bugs",
	feature: "/reports/features"
}

export const KIND_COLORS: Record<ReportKind, string> = {
	bug: "var(--tn-red)",
	feature: "var(--tn-purple)"
}

export const TARGET_LABELS: Record<ReportTarget, string> = {
	script: "script",
	sdk: "SDK",
	client: "client",
	website: "website"
}

const isOneOf =
	<T extends string>(values: readonly T[]) =>
	(value: unknown): value is T =>
		typeof value === "string" && (values as readonly string[]).includes(value)

export const isReportStatus = isOneOf(REPORT_STATUSES)
export const isReportKind = isOneOf(REPORT_KINDS)
export const isReportTarget = isOneOf(REPORT_TARGETS)

/** What a report is about: its script's title for a script report, the target otherwise. */
export const reportSubject = (report: { target: ReportTarget; script_title: string | null }) =>
	report.target === "script" ? (report.script_title ?? "a script") : TARGET_LABELS[report.target]

/** A report's attachment as text for a `<pre>`: pretty JSON, or the raw text. */
export const attachmentText = (value: unknown) =>
	typeof value === "string" ? value : JSON.stringify(value, null, 2)
