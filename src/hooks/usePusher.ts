import { useEffect, useRef } from "react";
import { getPusher } from "@/services/pusherClient";

type EventHandler = (data: unknown) => void;

/**
 * Subscribes to Pusher events. Handlers are read from a ref on each message so you are not stuck
 * with a stale closure when the parent re-renders (channelName unchanged).
 */
export function usePusherChannel(
  channelName: string | null,
  events: Record<string, EventHandler>,
) {
  const eventsRef = useRef(events);
  eventsRef.current = events;

  useEffect(() => {
    if (!channelName) return;
    const pusher = getPusher();
    if (!pusher) return;

    const channel = pusher.subscribe(channelName);
    const names = Object.keys(eventsRef.current);
    const wrappers: Record<string, EventHandler> = {};

    for (const name of names) {
      const wrapper: EventHandler = (data) => {
        eventsRef.current[name]?.(data);
      };
      wrappers[name] = wrapper;
      channel.bind(name, wrapper);
    }

    return () => {
      for (const name of names) {
        channel.unbind(name, wrappers[name]);
      }
      pusher.unsubscribe(channelName);
    };
  }, [channelName]);
}
