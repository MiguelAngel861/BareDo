import type { JSX } from 'preact';

export function CovenantSection(): JSX.Element {
  return (
    <section
      id="principles"
      class="landing-section landing-covenant-section"
      aria-labelledby="covenant-title"
    >
      <div class="landing-covenant-box">
        <span class="landing-section-index">04 / 04 · PRINCIPLES</span>
        <div class="landing-covenant-header">
          <svg
            class="landing-covenant-star"
            viewBox="0 0 32 32"
            width="28"
            height="28"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M 16.0,1.5 L 18.9,10.98 L 28.56,8.75 L 21.8,16.0 L 28.56,23.25 L 18.9,21.02 L 16.0,30.5 L 13.1,21.02 L 3.44,23.25 L 10.2,16.0 L 3.44,8.75 L 13.1,10.98 Z M 17.2,13.92 L 18.4,16.0 L 17.2,18.08 L 14.8,18.08 L 13.6,16.0 L 14.8,13.92 Z"
            />
          </svg>
          <h2 id="covenant-title" class="landing-covenant-title">
            BUILT TO STAY OUT OF YOUR WAY.
          </h2>
        </div>

        <p class="landing-covenant-statement">
          Open BareDo, write down what needs doing, check it off when you finish, and close the tab.
          Managing your list should only take a few seconds.
        </p>

        <div class="landing-covenant-points">
          <div class="landing-covenant-point">
            <span class="point-num">01</span>
            <span class="point-title">NO DISTRACTIONS</span>
            <span class="point-desc">
              No streaks, no nudges, and no pop-ups competing for your attention.
            </span>
          </div>
          <div class="landing-covenant-point">
            <span class="point-num">02</span>
            <span class="point-title">JUST YOUR TASKS</span>
            <span class="point-desc">
              Made for personal work, with priorities, tags, and trash recovery instead of team
              feeds.
            </span>
          </div>
          <div class="landing-covenant-point">
            <span class="point-num">03</span>
            <span class="point-title">FAST BY DEFAULT</span>
            <span class="point-desc">
              Lightweight client state updates the screen on every keystroke while syncing with the
              API in the background.
            </span>
          </div>
        </div>

        <div class="landing-covenant-actions">
          <a href="/register" class="app-btn app-btn--primary app-btn--lg">
            CREATE AN ACCOUNT
          </a>
          <a href="/login" class="app-btn app-btn--secondary app-btn--lg">
            SIGN IN
          </a>
        </div>
      </div>
    </section>
  );
}
