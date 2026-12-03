/** Cloudflare Turnstile: what the browser widget and the server check share. */

/** Public by design; the secret half lives only on the server. Empty when not configured. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

/** Turnstile reports the action back, so a token from one form cannot be used on another endpoint. */
export const TURNSTILE_ACTIONS = {
  submission: "submission",
  jobApplication: "job_application",
} as const;

export type TurnstileAction = (typeof TURNSTILE_ACTIONS)[keyof typeof TURNSTILE_ACTIONS];

export const TURNSTILE_PENDING_MESSAGE = "⚠️ Please complete the security check, then submit again.";

/** True when the form must wait for the widget before it can be sent. */
export function needsTurnstile(token: string): boolean {
  return Boolean(TURNSTILE_SITE_KEY) && !token;
}

export interface TurnstileApi {
  render: (container: HTMLElement, options: Record<string, unknown>) => string | undefined;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise: Promise<TurnstileApi> | null = null;

/** Loads the Turnstile script once, however many forms ask. A failed load can be retried. */
export function loadTurnstile(): Promise<TurnstileApi> {
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error("Turnstile could not be loaded."));
    };

    script.src = SCRIPT_URL;
    script.async = true;
    script.onerror = fail;
    script.onload = () => {
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (api) resolve(api);
      else fail();
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}
