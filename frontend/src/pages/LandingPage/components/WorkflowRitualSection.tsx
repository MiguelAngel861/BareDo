import type { JSX } from 'preact';

interface RitualStep {
  step: string;
  timestamp: string;
  title: string;
  actionCode: string;
  description: string;
}

const RITUAL_STEPS: RitualStep[] = [
  {
    step: '01',
    timestamp: '09:15',
    title: 'QUICK CAPTURE',
    actionCode: 'C · NEW TASK',
    description:
      'Something comes up in the middle of work. Press C, type the title, hit Enter, and get right back to what you were doing.',
  },
  {
    step: '02',
    timestamp: '13:40',
    title: 'SORT AND FILTER',
    actionCode: 'J / K · CTRL+K',
    description:
      'Walk through your list with J and K, narrow things down by tag or priority in Ctrl+K, and edit any task in place with E.',
  },
  {
    step: '03',
    timestamp: '17:50',
    title: 'WRAP UP',
    actionCode: 'SPACE · DONE',
    description:
      'Press Space or X as you finish each task. Items update right away, and if your connection drops, your session picks back up when you return.',
  },
];

export function WorkflowRitualSection(): JSX.Element {
  return (
    <section
      id="workflow"
      class="landing-section landing-workflow-section"
      aria-labelledby="workflow-title"
    >
      <div class="landing-section-header">
        <span class="landing-section-index">03 / 04 · WORKFLOW</span>
        <h2 id="workflow-title" class="landing-section-title">
          HOW IT FITS YOUR DAY.
        </h2>
        <p class="landing-section-subhead">
          Capture a task, sort your list, and clear it out without breaking focus.
        </p>
      </div>

      <div class="landing-ritual-timeline">
        {RITUAL_STEPS.map((item) => (
          <div key={item.step} class="landing-ritual-card">
            <div class="landing-ritual-meta">
              <span class="landing-ritual-step">{item.step}</span>
              <span class="landing-ritual-time">{item.timestamp}</span>
              <span class="landing-ritual-code">{item.actionCode}</span>
            </div>
            <h3 class="landing-ritual-title">{item.title}</h3>
            <p class="landing-ritual-desc">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
