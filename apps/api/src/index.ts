import { BunRuntime as PlatformRuntime } from "@effect/platform-bun";
import { Effect, Layer } from "effect";
import HonoApp from "./HonoApp.js";
import apiRoutes from "./routes/api.routes.js";
import serviceRoutes from "./routes/service.routes.js";

const Server = Layer.scopedDiscard(
  Effect.all([apiRoutes, serviceRoutes]).pipe(
    Effect.andThen(() => Effect.log("hono server started")),
  ),
).pipe(Layer.provide(HonoApp.Default));

export default Server.pipe(Layer.launch, PlatformRuntime.runMain);
