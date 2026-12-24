/**
 * Prints one screen of the skeleton, with everything that can be tapped:
 *   npx tsx prototypes/skeleton/tap.ts <address> [lessons finished] [goal]
 * Typing a word into the search is the address "/search?q=chain rule".
 */
import { always, show } from './screens.ts';

const [address = '/', done = '0', goal] = process.argv.slice(2);
const { title, body } = show(address, { done: Number(done), ...(goal && { goal }) });
console.log(`# ${title}\n`);
for (const line of body) console.log(typeof line === 'string' ? `  ${line}` : `  [${line.label}]  -> ${line.to}`);
if (!address.startsWith('/play')) console.log(`\nAlways on the screen: ${always.map(({ label, to }) => `[${label}] -> ${to}`).join('  ')}`);
