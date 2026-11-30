import type { JSX } from 'preact';
import { Badge } from '@/shared/ui/index.ts';

interface CutItem {
  removed: string;
  instead: string;
}

const CUTS: CutItem[] = [
  {
    removed: 'Waiting on loading spinners after every click',
    instead: 'Instant updates that sync in the background, with automatic rollback on failure',
  },
  {
    removed: 'Daily streaks, unread counters, and confetti animations',
    instead: 'A quiet list that simply shows what is pending and what is done',
  },
  {
    removed: 'Nested project boards, workspaces, and comment threads',
    instead: 'One straightforward list with priorities, tags, and search',
  },
  {
    removed: 'Hunting through menus with a mouse for basic actions',
    instead: 'Keyboard shortcuts (J, K, X, C) and a Command Palette (Ctrl+K) that work anywhere',
  },
];

export function RazorSection(): JSX.Element {
  return (
    <section
      id="philosophy"
      class="landing-section landing-razor-section"
      aria-labelledby="razor-title"
    >
      <div class="landing-section-header">
        <span class="landing-section-index">02 / 04 · APPROACH</span>
        <h2 id="razor-title" class="landing-section-title">
          KEPT SIMPLE ON PURPOSE.
        </h2>
        <p class="landing-section-subhead">
          Most task apps pile on features until checking off a single item feels like work. BareDo
          strips that back to a fast, quiet list.
        </p>
      </div>

      <div class="landing-razor-grid">
        <div class="landing-razor-column column-excised">
          <Badge variant="danger" size="sm">
            LEFT OUT
          </Badge>
          <ul class="landing-razor-list">
            {CUTS.map((item) => (
              <li key={item.removed} class="landing-razor-item item-excised">
                <span class="razor-indicator-cross" aria-hidden="true">
                  ✕
                </span>
                <span class="razor-text">{item.removed}</span>
              </li>
            ))}
          </ul>
        </div>

        <div class="landing-razor-column column-retained">
          <Badge variant="solid" size="sm">
            WHAT YOU GET
          </Badge>
          <ul class="landing-razor-list">
            {CUTS.map((item) => (
              <li key={item.instead} class="landing-razor-item item-retained">
                <span class="razor-indicator-check" aria-hidden="true">
                  ■
                </span>
                <span class="razor-text">{item.instead}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
