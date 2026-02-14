import { Inngest } from 'inngest';

export const inngest = new Inngest({
  id: 'ai-video-host',
  eventKey: process.env.INNGEST_EVENT_KEY,
});
