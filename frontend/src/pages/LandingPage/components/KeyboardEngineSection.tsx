import type { JSX } from 'preact';

interface ShortcutCard {
  keys: string[];
  action: string;
  description: string;
}

const SHORTCUTS: ShortcutCard[] = [
  {
    keys: ['J', 'K'],
    action: 'MOVE THROUGH TASKS',
    description: 'Step up and down your task list without taking your hands off the keyboard.',
  },
  {
    keys: ['SPACE', 'X'],
    action: 'INSTANT UPDATES',
    description:
      'Mark or unmark a task right away, before the server confirms. If the request fails, the app rolls it back on its own and shows a small alert.',
  },
  {
    keys: ['CTRL', 'K'],
    action: 'COMMAND PALETTE',
    description:
      'Open a search bar from anywhere to find tasks by title, filter by priority or tags, or jump straight to an item.',
  },
  {
    keys: ['C', 'E', 'D'],
    action: 'QUICK ACTIONS',
    description:
      'Create a task with C, edit the selected one with E, open details with Enter, or delete it with D.',
  },
];

export function KeyboardEngineSection(): JSX.Element {
  return (
    <section
      id="shortcuts"
      class="landing-section landing-shortcuts-section"
      aria-labelledby="shortcuts-title"
    >
      <div class="landing-section-header">
        <span class="landing-section-index">01 / 04 · KEYBOARD</span>
        <h2 id="shortcuts-title" class="landing-section-title">
          EVERYTHING FROM THE KEYBOARD.
        </h2>
        <p class="landing-section-subhead">
          Navigate your list, create or edit tasks, and search everything with simple shortcuts.
          Press ? anytime to view the shortcut guide.
        </p>
      </div>

      <div class="landing-shortcuts-grid">
        {SHORTCUTS.map((item) => (
          <div key={item.action} class="landing-shortcut-card">
            <div class="landing-shortcut-key-row">
              {item.keys.map((k) => (
                <kbd key={k} class="landing-kbd">
                  {k}
                </kbd>
              ))}
            </div>
            <h3 class="landing-shortcut-action">{item.action}</h3>
            <p class="landing-shortcut-desc">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
