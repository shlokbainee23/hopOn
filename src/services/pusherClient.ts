import Pusher from "pusher-js";

let client: Pusher | null = null;

export function getPusher(): Pusher | null {
  const key = import.meta.env.VITE_PUSHER_KEY;
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER;
  if (!key || !cluster) return null;
  if (!client) {
    client = new Pusher(key, { cluster, forceTLS: true });
  }
  return client;
}

export function disconnectPusher() {
  if (client) {
    client.disconnect();
    client = null;
  }
}
