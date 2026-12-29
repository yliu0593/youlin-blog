import { getWordCount } from './postStats';

export const SHUOSHUO_LIMIT = 5;

const clock = new Intl.DateTimeFormat('sv-SE', {
	timeZone: 'America/Indiana/Indianapolis',
	dateStyle: 'short',
	timeStyle: 'medium',
});

export function localTime(date = new Date()) {
	return clock.format(date).slice(0, 16);
}

type Entry = { time: string; text: string };

// Entries are appended in posting order. Older entries still count toward the heatmap.
export function archiveEntries(markdown: string): Entry[] {
	const parts = markdown.replaceAll('\r\n', '\n').split(/^## (\d{4}-\d\d-\d\d \d\d:\d\d)[ \t]*$/m);
	if (parts[0].trim()) throw new Error('Expected ## YYYY-MM-DD HH:mm before the first 说说');
	const entries: Entry[] = [];
	for (let i = 1; i < parts.length; i += 2) {
		const time = parts[i];
		const text = parts[i + 1].trim();
		if (!text || !Number.isFinite(Date.parse(time.replace(' ', 'T') + 'Z'))) {
			throw new Error('Invalid or empty 说说 at ' + time);
		}
		entries.push({ time, text });
	}
	return entries.reverse();
}

export function snapshot(markdown: string) {
	const entries = archiveEntries(markdown);
	const counts: Record<string, number> = {};
	for (const { time, text } of entries) {
		const day = time.slice(0, 10);
		counts[day] = (counts[day] ?? 0) + Math.max(1, getWordCount(text));
	}
	return { recent: entries.slice(0, SHUOSHUO_LIMIT), counts };
}
