export function isTypingTarget(e: Event): boolean {
  const target = e.target as HTMLElement | null;
  const tagName = target?.tagName?.toLowerCase();
  return Boolean(
    target?.isContentEditable ||
      tagName === 'input' ||
      tagName === 'textarea' ||
      tagName === 'select'
  );
}
