import { Effect } from "effect";
import HonoApp from "../HonoApp.js";

const routes = Effect.gen(function* () {
  const app = yield* HonoApp;

  yield* app.get("/hello/:name" as const, (c) =>
    Effect.gen(function* () {
      const name = c.req.param("name");
      return c.json({
        message: `Hello, ${name}!`,
      });
    }),
  );

  return app;
});

export default routes;
