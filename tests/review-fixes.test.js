import { describe, it, expect, beforeEach } from "vitest";
import { createApp, nextTick } from "vue";
import { mount } from "@vue/test-utils";
import CsgtMenu from "../src/CsgtMenu.vue";
import CsgtSidebar from "../src/index.js";

// Mimics Blade's {{ json_encode($x) }} inside a double-quoted attribute (e(): & " ' < > escaped).
const attrEscape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#039;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

describe("Review fix 1: entities in :user / :menu attributes cannot execute code", () => {
    beforeEach(() => {
        window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
        delete window.pwned;
    });
    it("treats an entity payload in the user name as plain text", () => {
        const payload = '&quot;+(window.pwned=1)+&quot;';
        const user = attrEscape(JSON.stringify({ name: payload, email: "a@x.com" }));
        const menu = attrEscape(JSON.stringify([{ label: payload, url: "/x", children: [] }]));
        document.body.innerHTML = `<div id="app"><csgt-layout :user="${user}" :menu="${menu}"></csgt-layout></div>`;
        const app = createApp();
        app.use(CsgtSidebar);
        app.mount("#app");
        expect(window.pwned).toBeUndefined();
        expect(document.querySelector(".csgt-sidebar-account").textContent).toContain(payload);
        expect(document.querySelector("#app-sidebar-menu").textContent).toContain(payload);
    });
});

describe("Review fix 2: icons survive Font Awesome replacing <i> with <svg>", () => {
    it("shows the right icon after the menu is filtered", async () => {
        const nodes = [
            { label: "A", icon: "icon-a", url: "/a", children: [] },
            { label: "B", icon: "icon-b", url: "/b", children: [] },
        ];
        const w = mount(CsgtMenu, { props: { nodes }, attachTo: document.body });
        // what FA's dom.watch() does:
        w.element.querySelectorAll("i.nav-icon").forEach((i) => {
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("data-icon", i.className.replace("nav-icon", "").trim());
            svg.setAttribute("class", "nav-icon");
            i.replaceWith(svg);
        });
        await w.setProps({ nodes: [nodes[1]] });
        const rows = [...w.element.querySelectorAll("li")];
        expect(rows).toHaveLength(1);
        expect(rows[0].textContent.trim()).toBe("B");
        expect(rows[0].querySelector("svg").getAttribute("data-icon")).toBe("icon-b");
        w.unmount();
    });
});

describe("Review fix 4: branch clicks during a search do not corrupt open state", () => {
    it("keeps the active branch open after clearing the search", async () => {
        const nodes = [
            { label: "Admin", url: null, children: [{ label: "Roles", url: "/r", active: true, children: [] }] },
        ];
        const w = mount(CsgtMenu, { props: { nodes, forceOpen: true } });
        await w.find("button.nav-link").trigger("click");
        await w.setProps({ forceOpen: false });
        expect(w.find("button.nav-link").attributes("aria-expanded")).toBe("true");
    });
});
