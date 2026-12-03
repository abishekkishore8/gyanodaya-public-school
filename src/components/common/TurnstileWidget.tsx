import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

import { TURNSTILE_SITE_KEY, loadTurnstile, type TurnstileAction, type TurnstileApi } from "@/lib/turnstile";

/** Narrower than this and Turnstile's normal widget would overflow. */
const MIN_FLEXIBLE_WIDTH = 300;

export interface TurnstileHandle {
  /** Asks for a new token. Each one works only once, so call this after every submit. */
  reset: () => void;
}

interface TurnstileWidgetProps {
  action: TurnstileAction;
  /** Receives the token, or "" when it expires or is cleared. Must be a stable function. */
  onToken: (token: string) => void;
  ref?: Ref<TurnstileHandle>;
}

/** Cloudflare's bot check. Renders nothing when no site key is configured. */
export default function TurnstileWidget({ action, onToken, ref }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<{ api: TurnstileApi; id: string } | null>(null);
  const [failed, setFailed] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      reset: () => {
        onToken("");
        if (widgetRef.current) widgetRef.current.api.reset(widgetRef.current.id);
      },
    }),
    [onToken],
  );

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let cancelled = false;

    loadTurnstile()
      .then((api) => {
        const container = containerRef.current;
        if (cancelled || !container) return;

        const id = api.render(container, {
          sitekey: TURNSTILE_SITE_KEY,
          action,
          theme: "light",
          size: container.clientWidth < MIN_FLEXIBLE_WIDTH ? "compact" : "flexible",
          callback: (token: string) => {
            setFailed(false);
            onToken(token);
          },
          "expired-callback": () => onToken(""),
          "error-callback": () => {
            onToken("");
            setFailed(true);
          },
        });
        if (id) widgetRef.current = { api, id };
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (widgetRef.current) widgetRef.current.api.remove(widgetRef.current.id);
      widgetRef.current = null;
      onToken("");
    };
  }, [action, onToken]);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <div>
      <div ref={containerRef} />
      {failed && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          The security check could not load. Please refresh the page, or call the school office.
        </p>
      )}
    </div>
  );
}
