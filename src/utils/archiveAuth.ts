import { createHmac, createHash, timingSafeEqual } from 'node:crypto';

export const COOKIE_NAME = 'shuoshuo_archive_session';
export const SESSION_SECONDS = 90 * 24 * 60 * 60;
export const MIN_PASSWORD_LENGTH = 12;

const digest = (s: string) => createHash('sha256').update(s).digest();
export function passwordMatches(input: string, password: string) {
	return input.length <= 256 && timingSafeEqual(digest(input), digest(password));
}
function signature(expires: string, password: string) {
	return createHmac('sha256', password).update('shuoshuo-archive:v1:' + expires).digest('hex');
}
export function makeSession(password: string, now = Date.now()) {
	const expires = String(Math.floor(now / 1000) + SESSION_SECONDS);
	return expires + '.' + signature(expires, password);
}
export function validSession(value: string | undefined, password: string, now = Date.now()) {
	if (!value || !/^\d{10,12}\.[0-9a-f]{64}$/.test(value)) return false;
	const [expires, provided] = value.split('.');
	const remaining = Number(expires) - Math.floor(now / 1000);
	if (remaining <= 0 || remaining > SESSION_SECONDS) return false;
	return timingSafeEqual(Buffer.from(provided, 'hex'), Buffer.from(signature(expires, password), 'hex'));
}
