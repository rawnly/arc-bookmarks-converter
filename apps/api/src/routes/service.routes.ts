import { Cause, Effect } from "effect";
import HonoApp from "../HonoApp.js";

const routes = Effect.gen(function* () {
  const app = yield* HonoApp;

  yield* app.get("/healthz" as const, (c) =>
    Effect.gen(function* () {
      return c.json({ ok: true });
    }),
  );

  yield* app.get("/readyz" as const, (c) =>
    Effect.gen(function* () {
      throw new Cause.UnknownException("not implemented");
      // return c.json({ ready: true });
    }),
  );

  return app;
});

export default routes;
