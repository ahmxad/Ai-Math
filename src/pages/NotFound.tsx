import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';

export function NotFound() {
  return (
    <div class="calm">
      <Title page="Page not found" />
      <h1 class="text-title">Page not found</h1>
      <p class="mt-2">Check the address, or go back to Today.</p>
      <a href={links.home} class="button mt-8">
        Go to Today
      </a>
    </div>
  );
}
