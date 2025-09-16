import { Schema } from "effect";

export const PageDataSchema = Schema.Struct({
  space: Schema.Struct({
    id: Schema.String,
    title: Schema.optional(Schema.String),
  }),
  items: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      parentID: Schema.optional(Schema.String),
      title: Schema.optional(Schema.String),
      data: Schema.optional(
        Schema.Struct({
          tab: Schema.optional(
            Schema.Struct({
              savedTitle: Schema.optional(Schema.String),
              savedURL: Schema.String,
            }),
          ),
        }),
      ),
    }),
  ),
});

export const NextDataSchema = <const F extends Schema.Struct.Fields>(
  data: Schema.Struct<F>,
) =>
  Schema.Struct({
    props: Schema.Struct({
      pageProps: Schema.Struct({
        data,
      }),
    }),
  });

export type PageData = Schema.Schema.Type<typeof PageDataSchema>;
