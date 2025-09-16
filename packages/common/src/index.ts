import { Effect, Schema, pipe } from "effect";
import { fromURL } from "cheerio";
import { NextDataSchema, PageDataSchema } from "./schema";
import { TreeNode, buildTree } from "./tree";

const parseRawData = Effect.fn("parseRawData")(function* (url: string) {
  const $ = yield* Effect.tryPromise({
    try: () => fromURL(url),
    catch: () => Effect.dieMessage("failed to fetch url"),
  });

  const jsonString = yield* Effect.try(() =>
    JSON.parse($("#__NEXT_DATA__").text()),
  );

  const schema = NextDataSchema(PageDataSchema);

  const {
    props: {
      pageProps: { data },
    },
  } = yield* pipe(jsonString, Schema.decodeUnknown(schema));

  return data;
});

export const getTreeFromURL = Effect.fn("getTreeFromURL")(function* (
  url: string,
) {
  const { items, space } = yield* parseRawData(url);

  const tree = buildTree(items, space.title ?? "arc bookmarks");
  const nodes: TreeNode[] = [];

  for (const [id, node] of tree.entries()) {
    const item = items.find((i) => i.id === id);
    if (!item) continue;

    const isRoot = !item.parentID;
    if (isRoot) {
      nodes.push(node);
    }
  }

  return { nodes, space };
});

export function buildBookmarkHTML(tree: TreeNode[]): string {
  // The wrapper for the current level is an unordered list
  let htmlOutput = "<DL><p>\n";

  for (const node of tree) {
    if (node.url) {
      // This is a Link Node
      htmlOutput += `<DT><A HREF="${node.url}" ADD_DATE="${Date.now()}">${node.title}</A></DT>\n`;
    } else {
      // This is a Folder Node
      htmlOutput += `<DT><h3>${node.title}</h3>\n`;
      if (node.children && node.children.length > 0) {
        // Recursively build child HTML
        htmlOutput += buildBookmarkHTML(node.children);
      }
      htmlOutput += "</DT>\n";
    }
  }

  htmlOutput += "</DL><p>\n";
  return htmlOutput;
}

const TEMPLATE = `
<!DOCTYPE NETSCAPE-Bookmark-file-1>
<!-- This is an automatically generated file. It will be read and overwritten by the browser -->
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>{{title}}</TITLE>
<h1>{{title}}</h1>

{{content}}
</HTML>


`;

export const generateHTML = Effect.fn("generateHTML")(function* (url: string) {
  const { nodes, space } = yield* getTreeFromURL(url);
  const html = buildBookmarkHTML(nodes);

  return TEMPLATE.replaceAll(
    "{{title}}",
    space.title ?? "arc bookmarks",
  ).replace("{{content}}", html);
});
