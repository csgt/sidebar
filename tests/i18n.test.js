import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { t, setMessages, install } from "../src/i18n.js";
import CsgtLayout from "../src/CsgtLayout.vue";
import CsgtLogin from "../src/auth/CsgtLogin.vue";
import CsgtAccountMenu from "../src/CsgtAccountMenu.vue";

beforeEach(() => {
    window.matchMedia = vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => setMessages({}));

describe("t()", () => {
    it("returns the key when there is no translation (Laravel convention)", () => {
        expect(t("Email Address")).toBe("Email Address");
    });
    it("returns the translation and replaces :placeholders", () => {
        setMessages({ "Hello :name": "Hola :name", Login: "Iniciar sesión" });
        expect(t("Login")).toBe("Iniciar sesión");
        expect(t("Hello :name", { name: "Ana" })).toBe("Hola Ana");
    });
    it("falls back to the key for an empty translation", () => {
        setMessages({ Login: "" });
        expect(t("Login")).toBe("Login");
    });
    it("does not return inherited object properties for keys like constructor", () => {
        expect(t("constructor")).toBe("constructor");
    });
    it("install exposes $t and accepts initial messages", () => {
        const app = { config: { globalProperties: {} } };
        install(app, { messages: { Login: "Entrar" } });
        expect(app.config.globalProperties.$t("Login")).toBe("Entrar");
    });
});

describe("translations in the components", () => {
    it("auth screens use the messages set by the layout translations prop", () => {
        mount(CsgtLayout, { props: { guest: true, translations: { Login: "Iniciar sesión", Password: "Contraseña" } } });
        const w = mount(CsgtLogin, { props: { action: "/login" } });
        expect(w.text()).toContain("Iniciar sesión");
        expect(w.text()).toContain("Contraseña");
    });
    it("updates reactively when the translations change", async () => {
        const w = mount(CsgtAccountMenu, { props: { user: { name: "Ana" } } });
        expect(w.text()).toContain("Log out");
        setMessages({ "Log out": "Cerrar sesión" });
        await w.vm.$nextTick();
        expect(w.text()).toContain("Cerrar sesión");
    });
    it("an explicit label prop wins over the translation", () => {
        setMessages({ "Log out": "Cerrar sesión" });
        const w = mount(CsgtAccountMenu, { props: { user: { name: "Ana" }, logoutLabel: "Salir" } });
        expect(w.text()).toContain("Salir");
        expect(w.text()).not.toContain("Cerrar sesión");
    });
    it("layout labels come from the translations prop", () => {
        const w = mount(CsgtLayout, { props: { user: { name: "Ana" }, translations: { "Main menu": "Menú principal", Menu: "Menú" } } });
        expect(w.find("nav").attributes("aria-label")).toBe("Menú principal");
        expect(w.find("aside").attributes("aria-label")).toBe("Menú");
    });
});
