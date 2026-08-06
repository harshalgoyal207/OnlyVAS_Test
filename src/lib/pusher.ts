import PusherServer from 'pusher';
import PusherClient from 'pusher-js';

// Fallbacks are provided so the app doesn't crash if env vars are missing before setup
export const pusherServer = new PusherServer({
  appId: process.env.PUSHER_APP_ID || 'dummy_app_id',
  key: process.env.NEXT_PUBLIC_PUSHER_KEY || 'dummy_key',
  secret: process.env.PUSHER_SECRET || 'dummy_secret',
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'us2',
  useTLS: true,
});

// We only instantiate the client when we actually need to subscribe (usually on the client side)
export const getPusherClient = () => {
  if (typeof window === 'undefined') {
    return null; // Don't instantiate on the server
  }
  
  // Singleton pattern for the client to prevent multiple connections
  if (!(window as any).pusherClientInstance) {
    (window as any).pusherClientInstance = new PusherClient(
      process.env.NEXT_PUBLIC_PUSHER_KEY || 'dummy_key',
      {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'us2',
      }
    );
  }
  
  return (window as any).pusherClientInstance as PusherClient;
};
