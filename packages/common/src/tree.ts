import { PageData } from "./schema";

export interface TreeNode {
  id: string;
  title: string;
  url?: string;
  children: TreeNode[];
}

export function buildTree(items: PageData["items"], spaceTitle: string) {
  const nodes = new Map<string, TreeNode>();

  for (const item of items) {
    const { id, parentID } = item;
    const url = item.data?.tab?.savedURL;
    const title = item.title ?? item.data?.tab?.savedTitle;

    if (!title) continue;

    let node = nodes.get(id);
    if (!node) {
      node = { id, title, children: [] };
      nodes.set(id, node);
    } else {
      node.title = title;
    }

    if (url) {
      node.url = url;
    }

    if (parentID) {
      let parent = nodes.get(parentID);
      if (!parent) {
        const parentTitle =
          items.find((i) => i.id === parentID)?.title ?? spaceTitle;
        parent = {
          id: parentID,
          title: parentTitle,
          children: [],
        };
        nodes.set(parentID, parent);
      }

      parent.children.push(node);
    }
  }

  return nodes;
}
