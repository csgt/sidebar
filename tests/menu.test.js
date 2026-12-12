import { describe, it, expect } from "vitest";
import { normalize, filterNodes, hasActive } from "../src/menu.js";

const tree = [
    { label: "Inicio", url: "/", children: [] },
    {
        label: "Administración",
        children: [
            { label: "Usuarios", url: "/users", children: [] },
            { label: "Catálogos", children: [{ label: "Roles", url: "/roles", active: true, children: [] }] },
        ],
    },
];

describe("normalize", () => {
    it("lowercases, trims and strips accents", () => {
        expect(normalize("  Administración ")).toBe("administracion");
    });
});

describe("filterNodes", () => {
    it("returns the input for an empty query", () => {
        expect(filterNodes(tree, "  ")).toBe(tree);
    });
    it("keeps all children of a matching parent", () => {
        const r = filterNodes(tree, "administracion");
        expect(r).toHaveLength(1);
        expect(r[0].children).toHaveLength(2);
    });
    it("keeps only the path to a matching grandchild", () => {
        const r = filterNodes(tree, "roles");
        expect(r.map((n) => n.label)).toEqual(["Administración"]);
        expect(r[0].children.map((n) => n.label)).toEqual(["Catálogos"]);
        expect(r[0].children[0].children.map((n) => n.label)).toEqual(["Roles"]);
    });
    it("requires every term to match one label", () => {
        expect(filterNodes(tree, "usuar cat")).toEqual([]);
        expect(filterNodes(tree, "usuar ios")).toHaveLength(1);
    });
    it("returns [] when nothing matches and does not mutate", () => {
        const before = JSON.stringify(tree);
        expect(filterNodes(tree, "zzz")).toEqual([]);
        expect(JSON.stringify(tree)).toBe(before);
    });
});

describe("hasActive", () => {
    it("is true when a descendant is active", () => {
        expect(hasActive(tree[1])).toBe(true);
        expect(hasActive(tree[0])).toBe(false);
    });
});
