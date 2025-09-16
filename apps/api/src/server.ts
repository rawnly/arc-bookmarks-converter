import { serve } from "bun";
import { Effect, Runtime } from "effect";
import { Hono } from "hono";

export default class Server extends Effect.Service<Server>()("server", {
  scoped: Effect.gen(function* () {
    const app = new Hono();
    const runtime = yield* Effect.runtime<never>();

    app.use("*", (c, next) => {
      const run = <A, E>(f: Effect.Effect<A, E>) =>
        Runtime.runPromise(runtime, f);

      c.set("runtime", runtime);
      c.set("run", run);

      return next();
    });

    app.get("/", (c) =>
      c.var.run(
        Effect.succeed(
          c.json({
            hello: "",
          }),
        ),
      ),
    );

    yield* Effect.log("server is running");

    yield* Effect.acquireRelease(
      Effect.sync(() =>
        serve({
          fetch: app.fetch,
          port: 3000,
        }),
      ),
      (server) =>
        Effect.sync(() => {
          server.stop();
        }),
    );

    return {};
  }).pipe(Effect.annotateLogs({ file: "server.ts" })),
}) { }

declare module "hono" {
  type Deps = never;

  interface ContextVariableMap {
    runtime: Runtime.Runtime<Deps>;
    run: <A, E>(f: Effect.Effect<A, E, Deps>) => Promise<A>;
  }
}
