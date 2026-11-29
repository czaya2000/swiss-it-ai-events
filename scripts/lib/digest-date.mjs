// Date helpers for the weekly digest.
// Pure YYYY-MM-DD arithmetic (UTC dates), no machine-local timezone.

export const addDays = (iso, n) => {
	const d = new Date(`${iso}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + n);
	return d.toISOString().slice(0, 10);
};

/**
 * The Monday this digest is for. The draft is built on Sunday evening for the
 * owner to send Monday morning, so a Sunday date maps to the NEXT Monday;
 * Monday stays Monday; Tue-Sat snap back to that week's Monday.
 */
export function digestWeekStart(iso) {
	const day = new Date(`${iso}T00:00:00Z`).getUTCDay(); // 0 = Sunday
	return day === 0 ? addDays(iso, 1) : addDays(iso, 1 - day);
}

export function isoWeek(iso) {
	const d = new Date(`${iso}T00:00:00Z`);
	const day = d.getUTCDay() || 7;
	d.setUTCDate(d.getUTCDate() + 4 - day);
	const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
	return { week: Math.ceil(((d - yearStart) / 86400000 + 1) / 7), year: d.getUTCFullYear() };
}

/**
 * Resolve the digest Monday plus the firstSeen window (last `days` days ending
 * the Sunday before that Monday) and the upcoming horizon.
 */
export function resolveDigestDates(calendarDate, { days = 7, ahead = 14, from: fromArg } = {}) {
	const weekStart = digestWeekStart(calendarDate);
	const sunday = addDays(weekStart, -1);
	const since = addDays(sunday, -days); // exclusive
	const horizon = addDays(weekStart, ahead - 1); // inclusive
	const from = fromArg ?? weekStart;
	return { weekStart, sunday, since, horizon, from };
}
