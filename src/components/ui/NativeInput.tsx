import React, { useId } from 'react';
import { normalizeDigits, normalizeNumericInput } from '../../utils/numeralNormalize';

export interface NativeInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'autoComplete'> {
  /**
   * When true (or when inputMode is 'decimal' | 'numeric'), converts Arabic/Persian
   * numerals to ASCII and keeps digits, decimal point, and minus sign cleanly.
   */
  numeric?: boolean;
  /** Optional Enter key action callback (since inputs never sit inside <form>). */
  onEnter?: () => void;
}

/**
 * MIVRA Rule 12 Hardened Input:
 * - Uses type="search" + neutral mq_f_* name + anti-autofill attributes to suppress
 *   Android Chrome's Key / Credit Card / Location accessory bar above Gboard.
 * - Preserves decimal/numeric mobile keypads and Arabic/Persian digit conversion.
 */
export const NativeInput = React.forwardRef<HTMLInputElement, NativeInputProps>(
  (
    {
      numeric,
      inputMode = 'decimal',
      name,
      enterKeyHint = 'done',
      onChange,
      onKeyDown,
      onEnter,
      ...rest
    },
    ref
  ) => {
    const reactId = useId();
    const neutralName = name ?? `mq_f_${reactId.replace(/[^a-zA-Z0-9]/g, '')}`;
    const isNumeric = numeric ?? (inputMode === 'decimal' || inputMode === 'numeric');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const nextVal = isNumeric ? normalizeNumericInput(raw) : normalizeDigits(raw);
      if (nextVal !== raw) {
        e.target.value = nextVal;
      }
      onChange?.(e);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        onEnter?.();
      }
      onKeyDown?.(e);
    };

    return (
      <input
        ref={ref}
        type="search"
        name={neutralName}
        inputMode={inputMode}
        autoComplete="off"
        aria-autocomplete="none"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint={enterKeyHint}
        data-form-type="other"
        data-lpignore="true"
        data-1p-ignore="true"
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        {...rest}
      />
    );
  }
);

NativeInput.displayName = 'NativeInput';
