import { lowerCase, upperFirst } from 'lodash';
import type { Command } from '../models/types/commandTypes';

/** An OBS command in words: `Switch to "Game"`, `Save replay buffer`, `Set input mute: input name Mic`. */
export const commandText = ({ requestType, payload }: Pick<Command, 'requestType' | 'payload'>) => {
	const values = (payload ?? {}) as Record<string, unknown>;
	if (requestType === 'SetCurrentProgramScene') return `Switch to "${values.sceneName}"`;
	const details = Object.entries(values).map(([key, value]) => `${lowerCase(key)} ${value}`).join(', ');
	return upperFirst(lowerCase(String(requestType))) + (details ? `: ${details}` : '');
};
