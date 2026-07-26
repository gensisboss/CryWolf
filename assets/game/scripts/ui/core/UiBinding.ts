import { Label, Node } from 'cc';

export function requireNode(root: Node, path: string): Node {
    const node = root.getChildByPath(path);
    if (!node) throw new Error(`Prefab ${root.name} is missing node: ${path}`);
    return node;
}

export function requireLabel(node: Node): Label {
    const label = node.getComponent(Label) ?? node.getChildByName('Label')?.getComponent(Label);
    if (!label) throw new Error(`Prefab node ${node.name} is missing Label`);
    return label;
}

export function contentRoot(screenRoot: Node): Node {
    return requireNode(screenRoot, 'PrefabContent');
}
