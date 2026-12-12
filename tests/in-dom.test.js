import { describe, it, expect, beforeEach } from "vitest";
import { createApp } from "vue";
import CsgtSidebar from "../src/index.js";

// Mirrors what the csgt/ui layout stub renders: JSON in single-quoted attributes (JSON_HEX_APOS|JSON_HEX_QUOT).
const menu = [
    { label: `O'Brien "<script>alert(1)</script>"`, icon: "", url: null, active: false, children: [{ label: "Hijo", url: "/h", active: true, children: [] }] },
];
const attr = JSON.stringify(menu).replace(/'/g, "\\u0027");

beforeEach(() => {
    window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
    document.body.innerHTML = `
      <div id="app">
        <csgt-layout app-name="App" :user='{"name":"Ana","email":"a@x.com"}' :menu='${attr}' csrf="t">
          <template #title>Titulo</template>
          <template #breadcrumb>Migas</template>
          <p id="content">contenido {{ 1 + 1 }}</p>
        </csgt-layout>
      </div>`;
});

describe("in-DOM template (Blade output)", () => {
    it("mounts with slots and a menu whose labels contain quotes and HTML", () => {
        const app = createApp();
        app.use(CsgtSidebar);
        app.mount("#app");
        const root = document.getElementById("app");
        expect(root.querySelector("main h3").textContent).toBe("Titulo");
        expect(root.querySelector("#content").textContent).toBe("contenido 2");
        expect(root.querySelector("#app-sidebar-menu").textContent).toContain(`O'Brien "<script>alert(1)</script>"`);
        expect(root.querySelector("#app-sidebar-menu script")).toBeNull();
        expect(root.querySelector("a.active").textContent).toBe("Hijo");
        expect(root.querySelector("button.nav-link").getAttribute("aria-expanded")).toBe("true");
    });
});
