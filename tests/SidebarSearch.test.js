import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import SidebarSearch from "../src/SidebarSearch.vue";

const base = { controls: "m", modelValue: "" };

describe("SidebarSearch", () => {
    it("emits update:modelValue when typing", async () => {
        const w = mount(SidebarSearch, { props: base });
        await w.find("input").setValue("usu");
        expect(w.emitted("update:modelValue")[0]).toEqual(["usu"]);
    });
    it("shows the empty message in the status region when noResults", () => {
        const w = mount(SidebarSearch, { props: { ...base, noResults: true, emptyMessage: "Nada" } });
        expect(w.find("[role=status]").text()).toBe("Nada");
    });
    it("hides the empty message otherwise", () => {
        const w = mount(SidebarSearch, { props: base });
        expect(w.find("[role=status]").text()).toBe("");
    });
    it("compact: search is hidden until toggled, Esc collapses and clears", async () => {
        const w = mount(SidebarSearch, { props: { ...base, modelValue: "x", compact: true }, attachTo: document.body });
        const panel = () => w.find("[role=search]");
        expect(panel().isVisible()).toBe(false);
        await w.find("button.csgt-sidebar-search-toggle").trigger("click");
        expect(panel().isVisible()).toBe(true);
        expect(w.find("button.csgt-sidebar-search-toggle").attributes("aria-expanded")).toBe("true");
        await w.trigger("keydown.esc");
        expect(panel().isVisible()).toBe(false);
        expect(w.emitted("update:modelValue").at(-1)).toEqual([""]);
    });
    it("non-compact: Esc with a query clears it", async () => {
        const w = mount(SidebarSearch, { props: { ...base, modelValue: "abc" } });
        await w.trigger("keydown.esc");
        expect(w.emitted("update:modelValue").at(-1)).toEqual([""]);
    });
});
