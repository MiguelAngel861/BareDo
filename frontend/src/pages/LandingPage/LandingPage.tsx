import type { JSX } from 'preact';
import { useDocumentTitle } from '@/shared/hooks/index.ts';
import {
  CovenantSection,
  HeroSection,
  KeyboardEngineSection,
  LandingFooter,
  LandingHeader,
  RazorSection,
  WorkflowRitualSection,
} from './components/index.ts';
import './LandingPage.css';

export function LandingPage(): JSX.Element {
  useDocumentTitle('BareDo — Keyboard-first task manager');

  return (
    <div class="landing-page">
      <LandingHeader />
      <main class="landing-main">
        <HeroSection />
        <KeyboardEngineSection />
        <RazorSection />
        <WorkflowRitualSection />
        <CovenantSection />
      </main>
      <LandingFooter />
    </div>
  );
}
