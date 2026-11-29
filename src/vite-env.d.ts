/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_QUALIFICATION_INTAKE_ENABLED?: string;
  readonly VITE_QUALIFICATION_INTAKE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
