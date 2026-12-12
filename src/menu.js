export function normalize(text) {
    return String(text ?? "")
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .trim();
}

export function hasActive(node) {
    return (node.children ?? []).some((child) => child.active === true || hasActive(child));
}

function filterLevel(nodes, terms, parentMatches) {
    const result = [];
    for (const node of nodes) {
        const label = normalize(node.label);
        const matches = parentMatches || terms.every((term) => label.includes(term));
        const children = filterLevel(node.children ?? [], terms, matches);
        if (matches || children.length) {
            result.push({ ...node, children });
        }
    }
    return result;
}

export function filterNodes(nodes, query) {
    const search = normalize(query);
    if (!search) {
        return nodes;
    }
    return filterLevel(nodes, search.split(/\s+/), false);
}
