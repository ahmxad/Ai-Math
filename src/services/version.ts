/** The commit and the day of this build. `vite.config.ts` fills it in. */
const [commit = 'development', day] = (import.meta.env.APP_VERSION as string | undefined)?.split(' ') ?? [];

export const VERSION = day ? `${commit}, ${new Date(day).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })}` : commit;
