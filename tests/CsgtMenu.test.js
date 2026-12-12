import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import CsgtMenu from "../src/CsgtMenu.vue";

const nodes = [
    { label: "Inicio", icon: "fas fa-home", url: "/", active: false, children: [] },
    {
        label: "Admin",
        icon: "",
        url: null,
        children: [
            { label: "Usuarios", url: "/users", children: [] },
            { label: "Catálogos", url: null, children: [{ label: "Roles", url: "/roles", active: true, children: [] }] },
        ],
    },
    { label: "Reportes", url: null, children: [{ label: "Ventas", url: "/ventas", children: [] }] },
];

const branch = (w, label) => w.findAll("button.nav-link").find((b) => b.text().includes(label));

describe("CsgtMenu", () => {
    it("marks the active leaf with .active and aria-current", () => {
        const a = mount(CsgtMenu, { props: { nodes } }).find("a.active");
        expect(a.text()).toBe("Roles");
        expect(a.attributes("aria-current")).toBe("page");
    });
    it("renders labels as text, never as HTML", () => {
        const w = mount(CsgtMenu, { props: { nodes: [{ label: "<b>x</b>", url: "/x", children: [] }] } });
        expect(w.find("b").exists()).toBe(false);
        expect(w.text()).toBe("<b>x</b>");
    });
    it("opens ancestors of the active leaf and collapses the others", () => {
        const w = mount(CsgtMenu, { props: { nodes } });
        expect(branch(w, "Admin").attributes("aria-expanded")).toBe("true");
        expect(branch(w, "Catálogos").attributes("aria-expanded")).toBe("true");
        expect(branch(w, "Reportes").attributes("aria-expanded")).toBe("false");
        expect(branch(w, "Reportes").classes()).toContain("collapsed");
        expect(w.find("ul#" + branch(w, "Admin").attributes("aria-controls")).classes()).toContain("show");
    });
    it("opening a branch closes its open sibling", async () => {
        const w = mount(CsgtMenu, { props: { nodes } });
        await branch(w, "Reportes").trigger("click");
        expect(branch(w, "Reportes").attributes("aria-expanded")).toBe("true");
        expect(branch(w, "Admin").attributes("aria-expanded")).toBe("false");
    });
    it("clicking an open branch closes it", async () => {
        const w = mount(CsgtMenu, { props: { nodes } });
        await branch(w, "Admin").trigger("click");
        expect(branch(w, "Admin").attributes("aria-expanded")).toBe("false");
    });
    it("forceOpen opens every branch", () => {
        const w = mount(CsgtMenu, { props: { nodes, forceOpen: true } });
        expect(w.findAll("button.nav-link").every((b) => b.attributes("aria-expanded") === "true")).toBe(true);
    });
    it("renders no icon element for an empty icon", () => {
        const w = mount(CsgtMenu, { props: { nodes } });
        expect(w.findAll("i.nav-icon")).toHaveLength(1);
    });
    it("renders an empty list for no nodes", () => {
        const w = mount(CsgtMenu, { props: { nodes: [] } });
        expect(w.find("ul[data-csgt-sidebar-menu]").exists()).toBe(true);
        expect(w.findAll("li")).toHaveLength(0);
    });
});
