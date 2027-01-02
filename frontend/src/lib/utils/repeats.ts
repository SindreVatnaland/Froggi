/** "Repeats" (the When card `every {seconds}`): how its time is written and checked. Browser-safe. */
export const REPEAT_UNITS = { second: 1, minute: 60, hour: 3600 };
export type RepeatUnit = keyof typeof REPEAT_UNITS;
export const LONGEST_REPEAT = 24 * 3600;
/** An AI answers in seconds and costs something each time. */
export const SHORTEST_WITH_AI = 60;

export const isRepeat = (seconds: unknown): seconds is number => Number.isInteger(seconds) && (seconds as number) >= 1 && (seconds as number) <= LONGEST_REPEAT;

/** The largest unit that fits without a rest: 90 is "90 seconds", 120 "2 minutes". */
export const repeatUnit = (seconds: number): RepeatUnit => (['hour', 'minute'] as const).find((unit) => seconds > 0 && seconds % REPEAT_UNITS[unit] === 0) ?? 'second';

export function repeatText(seconds: unknown): string {
	if (typeof seconds !== 'number') return 'Every … seconds';
	const unit = repeatUnit(seconds), amount = seconds / REPEAT_UNITS[unit];
	return amount === 1 ? `Every ${unit}` : `Every ${amount} ${unit}s`;
}

/** What that makes: "Runs 120 times an hour", "Runs 4 times a day". */
export function repeatCount(seconds: number): string {
	const [times, per] = seconds > 3600 ? [86_400 / seconds, 'a day'] : [3600 / seconds, 'an hour'];
	const about = Number.isInteger(times) ? '' : 'about ', count = Math.round(times);
	return `Runs ${about}${count === 1 ? 'once' : `${count.toLocaleString('en-US')} times`} ${per}`;
}
