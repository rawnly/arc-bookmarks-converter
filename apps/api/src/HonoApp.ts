import { Cause, Effect, Exit, FiberId, FiberSet, Scope } from "effect";
import { serve } from "bun";
import { Context, Env, Hono, Input } from "hono";

export default class HonoApp extends Effect.Service<HonoApp>()("HonoApp", {
  scoped: Effect.gen(function* () {
    const app = new Hono();
    const scope = yield* Effect.scope;
    const runFork = yield* FiberSet.makeRuntime().pipe(Scope.extend(scope));

    yield* Effect.acquireRelease(
      Effect.sync(() => serve({ fetch: app.fetch, port: 3000 })),
      (server) => Effect.sync(() => server.stop()),
    );

    function addRoute<E extends Env, const P extends string, I extends Input>(
      method: keyof Pick<
        typeof app,
        "get" | "post" | "put" | "delete" | "patch"
      >,
      path: P,
      handler: (
        context: Context<E, P, I>,
      ) => Effect.Effect<Response, never, never>,
    ) {
      const effect = Effect.gen(function* () {
        app[method](path, async (c) => {
          const fiber = handler(c as any).pipe(
            Effect.withSpan(`route(${method}, ${path})`),
            Effect.onExit((exit) => {
              if (
                Exit.isFailure(exit) &&
                !Cause.isInterruptedOnly(exit.cause)
              ) {
                console.log("unhandled error");
                return Effect.annotateLogs(
                  Effect.logWarning("unhandled error in route", exit.cause),
                  {
                    method,
                    path,
                    headers: c.event.request.headers,
                  },
                );
              }

              const isOk = Exit.isSuccess(exit);

              return Effect.succeed(c.body(null, isOk ? 204 : 500));
            }),
            runFork,
          );

          c.req.raw.signal.addEventListener("abort", () => {
            fiber.unsafeInterruptAsFork(FiberId.none);
          });

          // return Effect.runPromise(
          //   fiber.await.pipe(
          //     Effect.andThen(
          //       Exit.getOrElse(
          //         (cause) => new Response(cause.toString(), { status: 500 }),
          //       ),
          //     ),
          //   ),
          // );

          return Effect.runPromise(
            fiber.await.pipe(
              Effect.andThen(
                Exit.getOrElse(
                  (cause) => new Response(cause.toString(), { status: 500 }),
                ),
              ),
            ),
          );
        });
      });

      return effect;
    }

    const get = addRoute.bind(null, "get");
    const post = addRoute.bind(null, "post");
    const put = addRoute.bind(null, "put");
    const del = addRoute.bind(null, "delete");
    const patch = addRoute.bind(null, "patch");

    const methods = {
      get,
      post,
      put,
      delete: del,
      patch,
    };

    return { raw: app, route: addRoute, ...methods };
  }),
}) { }
