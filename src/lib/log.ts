export type LogEntry = { stamp: string; tag: string | null; text: string }

const PREFIX = /^(\[\d+:\d+:\d+:\d+\])?(?:\[([^[\]]{1,32})\])?/

export function parseLog(log: string): { entries: LogEntry[]; tags: string[] } {
	const entries: LogEntry[] = []
	const tags = new Set<string>()
	for (const line of log.split("\n")) {
		const last = entries.at(-1)
		if (last && /^\s/.test(line)) {
			last.text += "\n" + line
			continue
		}
		const [, stamp = "", tag = null] = PREFIX.exec(line) ?? []
		if (tag) tags.add(tag)
		entries.push({ stamp, tag, text: line.slice(stamp.length) })
	}
	return { entries, tags: [...tags] }
}
