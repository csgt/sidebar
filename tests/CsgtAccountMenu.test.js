import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import CsgtAccountMenu from "../src/CsgtAccountMenu.vue";

const props = { user: { name: "ana pérez", email: "a@x.com" }, profileUrl: "/profile", logoutUrl: "/logout", csrf: "tok" };
const avatar = (w) => w.find(".csgt-sidebar-account-avatar").text();

describe("CsgtAccountMenu", () => {
    it("uses the uppercased first letter of the trimmed name as avatar", () => {
        expect(avatar(mount(CsgtAccountMenu, { props: { ...props, user: { name: "  ana " } } }))).toBe("A");
    });
    it("falls back to ? for an empty or blank name", () => {
        expect(avatar(mount(CsgtAccountMenu, { props: { ...props, user: { name: "   " } } }))).toBe("?");
        expect(avatar(mount(CsgtAccountMenu, { props: { ...props, user: {} } }))).toBe("?");
    });
    it("posts logout with the csrf token", () => {
        const w = mount(CsgtAccountMenu, { props });
        const form = w.find("form");
        expect(form.attributes("action")).toBe("/logout");
        expect(form.attributes("method")).toBe("post");
        expect(form.find("input[name=_token]").element.value).toBe("tok");
    });
    it("marks the profile link active", () => {
        const a = mount(CsgtAccountMenu, { props: { ...props, profileActive: true } }).find("a.dropdown-item");
        expect(a.classes()).toContain("active");
        expect(a.attributes("aria-current")).toBe("page");
        expect(a.attributes("href")).toBe("/profile");
    });
    it("shows name and email, and default Spanish labels", () => {
        const w = mount(CsgtAccountMenu, { props });
        expect(w.text()).toContain("ana pérez");
        expect(w.text()).toContain("a@x.com");
        expect(w.text()).toContain("Perfil");
        expect(w.text()).toContain("Cerrar sesión");
    });
});
