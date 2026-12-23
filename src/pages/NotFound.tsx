import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';

export function NotFound() {
  return (
    <>
      <Title page="Page not found" />
      <h1 class="text-3xl">This page does not exist</h1>
      <p class="mt-2">The address may have a typo, or the page has moved.</p>
      <a href={links.home} class="button mt-6">
        Go to the lessons
      </a>
    </>
  );
}
