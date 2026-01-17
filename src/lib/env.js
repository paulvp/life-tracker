// Environment variables helper - SERVER ONLY
import { env } from '$env/dynamic/private';

export const DATABASE_URL = env.DATABASE_URL;
export const OPENROUTER_API_KEY = env.OPENROUTER_API_KEY;
export const AI_MODEL = env.AI_MODEL || 'anthropic/claude-3-haiku';

if (!DATABASE_URL) {
	throw new Error('DATABASE_URL environment variable is not set');
}