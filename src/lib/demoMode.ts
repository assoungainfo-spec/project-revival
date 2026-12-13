export const DEMO_MODE_QUERY = 'demo';

/** Demo content is opt-in and never inferred from an account or a role. */
export function isDemoModeEnabled(search: string, environmentFlag?: string): boolean {
  if (environmentFlag === 'true') return true;
  return new URLSearchParams(search).get(DEMO_MODE_QUERY) === '1';
}
