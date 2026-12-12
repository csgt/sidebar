import { describe, it, expect, beforeEach, vi } from "vitest";
import { mount } from "@vue/test-utils";
import CsgtLayout from "../src/CsgtLayout.vue";
import { install } from "../src/index.js";

let listeners;
beforeEach(() => {
    listeners = new Set();
    window.matchMedia = vi.fn(() => ({
        matches: true,
        addEventListener: (_, fn) => listeners.add(fn),
        removeEventListener: (_, fn) => listeners.delete(fn),
    }));
});

const props = {
    appName: "Mi App",
    user: { name: "Ana", email: "a@x.com" },
    menu: [
        { label: "Usuarios", url: "/u", children: [] },
        { label: "Administración", url: null, children: [{ label: "Roles", url: "/r", children: [] }] },
    ],
    csrf: "t",
};
const make = (extra = {}) => mount(CsgtLayout, { props, ...extra });

describe("CsgtLayout", () => {
    it("renders brand, menu, account and default slot inside main", () => {
        const w = make({ slots: { default: "<p id='page'>page</p>" } });
        expect(w.find(".navbar-brand").text()).toBe("Mi App");
        expect(w.find("#app-sidebar-menu").text()).toContain("Usuarios");
        expect(w.find(".csgt-sidebar-account").exists()).toBe(true);
        expect(w.find("main #page").exists()).toBe(true);
    });
    it("fills the title, breadcrumb, brand, header-actions and footer slots", () => {
        const w = make({
            slots: {
                title: "<i id='t'>T</i>", breadcrumb: "<i id='b'>B</i>", brand: "<i id='br'>BR</i>",
                "header-actions": "<i id='ha'>HA</i>", footer: "<i id='f'>F</i>",
            },
        });
        for (const id of ["t", "b", "br", "ha", "f"]) expect(w.find("#" + id).exists()).toBe(true);
        expect(w.find(".navbar-brand").exists()).toBe(false);
    });
    it("replaces the menu with the menu slot", () => {
        const w = make({ slots: { menu: "<p id='custom'>x</p>" } });
        expect(w.find("#custom").exists()).toBe(true);
        expect(w.find("[data-csgt-sidebar-menu]").exists()).toBe(false);
    });
    it("replaces the account menu with the sidebar-footer slot", () => {
        const w = make({ slots: { "sidebar-footer": "<p id='sf'>x</p>" } });
        expect(w.find("#sf").exists()).toBe(true);
        expect(w.find(".csgt-sidebar-account").exists()).toBe(false);
    });
    it("guest renders only the default slot, without sidebar or user", () => {
        const w = mount(CsgtLayout, { props: { guest: true }, slots: { default: "<p id='g'>login</p>" } });
        expect(w.find("#g").exists()).toBe(true);
        expect(w.find("aside").exists()).toBe(false);
        expect(w.find("header").exists()).toBe(false);
    });
    it("renders with an empty menu and no user", () => {
        const w = mount(CsgtLayout, { props: { menu: [] } });
        expect(w.find("aside").exists()).toBe(true);
    });
    it("desktop toggle collapses and expands the sidebar", async () => {
        const w = make();
        const toggle = w.find("#app-sidebar-toggle");
        const aside = w.find("#app-sidebar");
        expect(toggle.attributes("aria-expanded")).toBe("true");
        await toggle.trigger("click");
        expect(aside.classes()).toContain("csgt-sidebar-collapsed");
        expect(aside.attributes("inert")).toBeDefined();
        expect(toggle.attributes("aria-expanded")).toBe("false");
        await toggle.trigger("click");
        expect(aside.classes()).not.toContain("csgt-sidebar-collapsed");
        expect(aside.attributes("inert")).toBeUndefined();
        expect(toggle.attributes("aria-expanded")).toBe("true");
    });
    it("collapsed sidebar is not inert once the viewport becomes mobile", async () => {
        const w = make();
        await w.find("#app-sidebar-toggle").trigger("click");
        window.matchMedia.mock.results[0].value.matches = false;
        listeners.forEach((fn) => fn());
        await w.vm.$nextTick();
        expect(w.find("#app-sidebar").attributes("inert")).toBeUndefined();
    });
    it("search filters the menu accent-insensitively and reports no results", async () => {
        const w = make();
        const input = w.find("input[type=search]");
        await input.setValue("administracion");
        expect(w.find("#app-sidebar-menu").text()).toContain("Roles");
        expect(w.find("#app-sidebar-menu").text()).not.toContain("Usuarios");
        await input.setValue("zzz");
        expect(w.find("[role=status]").text()).toContain("No hay elementos");
    });
    it("copyright shows 2025 for 2025 and a range afterwards", () => {
        expect(make({ props: { ...props, year: 2025, company: "ACME" } }).find("footer").text()).toMatch(/2025\b(?!-)/);
        expect(make({ props: { ...props, year: 2027 } }).find("footer").text()).toContain("2025-2027");
    });
    it("removes the media query listener on unmount", () => {
        const w = make();
        expect(listeners.size).toBe(1);
        w.unmount();
        expect(listeners.size).toBe(0);
    });
    it("install registers the components globally", () => {
        const names = [];
        install({ component: (n) => names.push(n) });
        expect(names).toEqual(["csgt-layout", "csgt-menu", "csgt-account-menu", "sidebar-search"]);
    });
});
