import { describe, expect, it } from 'vitest';
import { isTypingTarget } from './dom.ts';

describe('isTypingTarget', () => {
  it('returns true for input, textarea, select and contentEditable elements', () => {
    for (const tag of ['input', 'textarea', 'select']) {
      const el = document.createElement(tag);
      expect(isTypingTarget({ target: el } as unknown as Event)).toBe(true);
    }
    const editable = document.createElement('div');
    Object.defineProperty(editable, 'isContentEditable', { value: true });
    expect(isTypingTarget({ target: editable } as unknown as Event)).toBe(true);
  });

  it('returns false for buttons, divs and null targets', () => {
    expect(isTypingTarget({ target: document.createElement('button') } as unknown as Event)).toBe(
      false
    );
    expect(isTypingTarget({ target: document.createElement('div') } as unknown as Event)).toBe(
      false
    );
    expect(isTypingTarget({ target: null } as unknown as Event)).toBe(false);
  });
});
