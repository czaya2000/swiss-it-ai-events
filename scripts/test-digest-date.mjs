// Unit tests for digest date helpers. No network, no event files required.
import {
	addDays,
	digestWeekStart,
	isoWeek,
	resolveDigestDates,
} from './lib/digest-date.mjs';

let failed = 0;
function eq(name, got, expected) {
	const a = typeof got === 'string' ? got : JSON.stringify(got);
	const b = typeof expected === 'string' ? expected : JSON.stringify(expected);
	if (a !== b) {
		console.error(`FAIL ${name}: got ${a}, expected ${b}`);
		failed += 1;
	} else {
		console.log(`ok   ${name}`);
	}
}

eq('Sunday maps to next Monday', digestWeekStart('2026-11-29'), '2026-11-30');
eq('Monday stays Monday', digestWeekStart('2026-11-30'), '2026-11-30');
eq('Friday snaps back to that Monday', digestWeekStart('2026-11-20'), '2026-11-16');
eq('Saturday snaps back to that Monday', digestWeekStart('2026-11-21'), '2026-11-16');

eq('year boundary Sun 2026-12-27 -> Mon 2026-12-28', digestWeekStart('2026-12-27'), '2026-12-28');
eq('ISO week of Sun 2026-12-27 is 52', isoWeek('2026-12-27'), { week: 52, year: 2026 });
eq('ISO week of Mon 2026-12-28 is 53', isoWeek(digestWeekStart('2026-12-27')), { week: 53, year: 2026 });

eq('year boundary Sun 2027-01-03 -> Mon 2027-01-04', digestWeekStart('2027-01-03'), '2027-01-04');
eq('ISO week of Sun 2027-01-03 is 53', isoWeek('2027-01-03'), { week: 53, year: 2026 });
eq('ISO week of Mon 2027-01-04 is 1/2027', isoWeek(digestWeekStart('2027-01-03')), { week: 1, year: 2027 });

const sun = resolveDigestDates('2026-11-29');
const mon = resolveDigestDates('2026-11-30');
eq('Sunday and Monday resolve the same Monday', sun.weekStart, mon.weekStart);
eq('week start is 2026-11-30', sun.weekStart, '2026-11-30');
eq('Sunday of window is 2026-11-29', sun.sunday, '2026-11-29');
eq('firstSeen since exclusive is 2026-11-22', sun.since, '2026-11-22');
eq('horizon is Monday+13 = 2026-12-13', sun.horizon, '2026-12-13');
eq('from defaults to Monday', sun.from, '2026-11-30');
eq('Sunday window matches Monday window', { ...sun }, { ...mon });
eq('ISO week 49 from Monday', isoWeek(sun.weekStart), { week: 49, year: 2026 });

const late = resolveDigestDates('2026-11-29', { from: '2026-12-01' });
eq('explicit --from is honoured', late.from, '2026-12-01');
eq('explicit --from does not change week start', late.weekStart, '2026-11-30');
eq('explicit --from does not change firstSeen sunday', late.sunday, '2026-11-29');

eq('addDays', addDays('2026-11-29', 1), '2026-11-30');

if (failed) {
	console.error(`${failed} failing test(s)`);
	process.exit(1);
}
console.log('All digest date tests passed.');
