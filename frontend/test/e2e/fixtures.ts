import { test as runner } from '@playwright/test';

export const test = runner.extend<{ localRequestsOnly: void }>({
  localRequestsOnly: [
    async ({ context, baseURL }, use) => {
      const origin = new URL(baseURL!).origin;
      await context.route(
        (url) => url.origin !== origin,
        (route) => route.abort(),
      );
      await use();
    },
    { auto: true },
  ],
});
