import { useContext } from 'solid-js';
import type { LessonId, SymbolId } from '../contracts/curriculum.ts';
import { bookmark } from '../services/progress.ts';
import { ProgressContext } from '../state/progress.ts';
import { Icon } from './Icon.tsx';

/** Marks a lesson or a symbol, to find it again under Bookmarks. */
export function BookmarkButton(props: { readonly id: LessonId | SymbolId; readonly name: string }) {
  const { progress, change } = useContext(ProgressContext);
  const isOn = () => progress().bookmarks.includes(props.id);
  return (
    <button
      type="button"
      class={['icon-button', { 'text-primary': isOn() }]}
      aria-label={`Bookmark: ${props.name}`}
      aria-pressed={isOn() ? 'true' : 'false'}
      onClick={() => {
        const [id, isWanted] = [props.id, !isOn()];
        void change(saved => bookmark(saved, id, isWanted, new Date()));
      }}
    >
      <Icon name="bookmark" isOn={isOn()} />
    </button>
  );
}
