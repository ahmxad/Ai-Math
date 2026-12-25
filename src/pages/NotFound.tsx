import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';

export function NotFound() {
  return (
    <>
      <Title page="Page not found" />
      <Stage class="-mx-5 h-[34svh] min-h-44" label="The attention formula." body={0} />
      <h1 class="text-title">Page not found</h1>
      <p class="mt-2">Check the address, or go back to Today.</p>
      <a href={links.home} class="button mt-6">
        Go to Today
      </a>
    </>
  );
}
