import { Data } from "effect";

export class HTTPError extends Data.TaggedError("server/HTTPError")<{
  status: number;
  message: string;
}> { }
