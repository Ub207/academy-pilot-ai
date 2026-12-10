import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './config';

let browserClient: SupabaseClient | null | undefined;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient !== undefined) return browserClient;

  const config = getSupabaseConfig();
  if (!config) {
    browserClient = null;
    return null;
  }

  browserClient = createBrowserClient(config.url, config.key);
  return browserClient;
}
