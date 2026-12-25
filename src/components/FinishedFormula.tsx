import { createSignal, onSettled } from 'solid-js';
import { stage } from '../world/stage.ts';

/** Shows how the formula looks at the end of the course, and back. */
export function FinishedFormula() {
  const [isOn, setOn] = createSignal(false);
  onSettled(() => () => stage.ahead(false));
  return (
    <button
      type="button"
      class="button button-quiet w-full"
      onClick={() => {
        const next = !isOn();
        setOn(next);
        stage.ahead(next);
        window.scrollTo(0, 0);
      }}
    >
      {isOn() ? 'Show my progress' : 'Show finished formula'}
    </button>
  );
}
