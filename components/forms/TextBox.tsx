'use client';

import { DictationField, type DictationFieldProps } from '@bitbaum/chatkit/react';

/** Botsmann's dictation server leg (app/api/transcribe), shared by every microphone. */
export const VOICE = { transcribeUrl: '/api/transcribe' } as const;

/**
 * Every place a person types prose in botsmann (descriptions, prompts,
 * messages, notes, titles) is chatkit's DictationField, through this one
 * wrapper, so the microphone and the field's behaviour come from the package
 * and botsmann sets its defaults once. Pass `label` and `hint` here rather
 * than wrapping the field in a <label>.
 */
export function TextBox(props: DictationFieldProps) {
  return <DictationField voice={VOICE} {...props} />;
}

export type TextBoxProps = DictationFieldProps;
