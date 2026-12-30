import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import CsgtLogin from "../src/auth/CsgtLogin.vue";
import CsgtRegister from "../src/auth/CsgtRegister.vue";
import CsgtForgotPassword from "../src/auth/CsgtForgotPassword.vue";
import CsgtResetPassword from "../src/auth/CsgtResetPassword.vue";
import CsgtConfirmPassword from "../src/auth/CsgtConfirmPassword.vue";
import CsgtVerifyEmail from "../src/auth/CsgtVerifyEmail.vue";
import { install } from "../src/index.js";
import CsgtLayout from "../src/CsgtLayout.vue";

const base = { action: "/login", csrf: "tok" };
const names = (w) => w.findAll("input:not([type=hidden])").map((i) => i.attributes("name"));

describe("shared card and form behavior (via CsgtLogin)", () => {
    it("posts to the action with the csrf token", () => {
        const w = mount(CsgtLogin, { props: base });
        const form = w.find("form");
        expect(form.attributes("method")).toBe("post");
        expect(form.attributes("action")).toBe("/login");
        expect(form.find("input[name=_token]").element.value).toBe("tok");
    });
    it("shows the logo, or the app name when there is no logo", () => {
        expect(mount(CsgtLogin, { props: { ...base, logo: "/l.svg", appName: "App" } }).find("img").attributes("alt")).toBe("App");
        const w = mount(CsgtLogin, { props: { ...base, appName: "App" } });
        expect(w.find("img").exists()).toBe(false);
        expect(w.text()).toContain("App");
    });
    it("shows a status alert only when there is a status", () => {
        expect(mount(CsgtLogin, { props: base }).find(".alert").exists()).toBe(false);
        expect(mount(CsgtLogin, { props: { ...base, status: "Enviado" } }).find(".alert-success").text()).toBe("Enviado");
    });
    it("marks invalid fields and shows the first error as text", () => {
        const w = mount(CsgtLogin, { props: { ...base, errors: { email: ["<b>Mal</b>", "otro"] } } });
        expect(w.find("input[name=email]").classes()).toContain("is-invalid");
        expect(w.find(".invalid-feedback").text()).toBe("<b>Mal</b>");
        expect(w.find(".invalid-feedback b").exists()).toBe(false);
        expect(w.find("input[name=password]").classes()).not.toContain("is-invalid");
    });
    it("accepts an error given as a plain string", () => {
        const w = mount(CsgtLogin, { props: { ...base, errors: { email: "Mal" } } });
        expect(w.find(".invalid-feedback").text()).toBe("Mal");
    });
    it("keeps the old email and never the password", () => {
        const w = mount(CsgtLogin, { props: { ...base, old: { email: "a@x.com", password: "secreto" } } });
        expect(w.find("input[name=email]").element.value).toBe("a@x.com");
        expect(w.find("input[name=password]").element.value).toBe("");
    });
    it("disables the submit button with a spinner once submitted", async () => {
        const w = mount(CsgtLogin, { props: base });
        await w.find("form").trigger("submit");
        expect(w.find("button[type=submit]").attributes("disabled")).toBeDefined();
        expect(w.find(".spinner-border").exists()).toBe(true);
    });
    it("toggles password visibility with an icon-only button that keeps an accessible name", async () => {
        const w = mount(CsgtLogin, { props: base });
        const toggle = w.find("button[aria-pressed]");
        expect(w.find("input[name=password]").attributes("type")).toBe("password");
        expect(toggle.text()).toBe("");
        expect(toggle.attributes("aria-label")).toBe("Show");
        expect(toggle.find("i").classes()).toEqual(expect.arrayContaining(["fas", "fa-eye"]));
        expect(toggle.find("i").classes()).not.toContain("fa-eye-slash");
        await toggle.trigger("click");
        expect(w.find("input[name=password]").attributes("type")).toBe("text");
        expect(toggle.attributes("aria-label")).toBe("Hide");
        expect(toggle.attributes("aria-pressed")).toBe("true");
        expect(toggle.find("i").classes()).toContain("fa-eye-slash");
    });
    it("shows the right icon even after Font Awesome replaced the <i> with an <svg>", async () => {
        const w = mount(CsgtLogin, { props: base, attachTo: document.body });
        const swap = () => w.element.querySelectorAll("button[aria-pressed] i").forEach((i) => {
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("data-icon", i.classList.contains("fa-eye-slash") ? "eye-slash" : "eye");
            i.replaceWith(svg);
        });
        swap();
        await w.find("button[aria-pressed]").trigger("click");
        swap();
        const icons = w.element.querySelectorAll("button[aria-pressed] svg");
        expect(icons).toHaveLength(1);
        expect(icons[0].getAttribute("data-icon")).toBe("eye-slash");
        w.unmount();
    });
    it("overrides labels with the labels prop and falls back to the English key otherwise", () => {
        const w = mount(CsgtLogin, { props: { ...base, labels: { email: "Email" } } });
        expect(w.text()).toContain("Email");
        expect(w.text()).toContain("Password");
    });
    it("focuses the first field", () => {
        expect(mount(CsgtLogin, { props: base }).find("input[name=email]").attributes("autofocus")).toBeDefined();
    });
});

describe("CsgtLogin", () => {
    it("requires an email by default", async () => {
        const input = mount(CsgtLogin, { props: base }).get("input[name=email]");
        await input.setValue("demo");
        expect(input.element.validity.typeMismatch).toBe(true);
    });
    it("accepts usernames and emails when enabled and keeps the email field name", async () => {
        const w = mount(CsgtLogin, { props: { ...base, allowUsername: true } });
        const input = w.get("input[name=email]");
        expect(input.attributes("autocomplete")).toBe("username");
        expect(w.get("label[for=auth-email]").text()).toBe("Username or Email Address");
        expect(input.element.checkValidity()).toBe(false);
        for (const value of ["demo", "demo@example.com"]) {
            await input.setValue(value);
            expect(input.element.checkValidity()).toBe(true);
            expect(new FormData(w.get("form").element).get("email")).toBe(value);
        }
    });
    it("has email, password and a remember-me switch checked by default", () => {
        const w = mount(CsgtLogin, { props: base });
        expect(names(w)).toEqual(["email", "password", "remember"]);
        const remember = w.find("input[name=remember]");
        expect(remember.classes()).toContain("form-check-input");
        expect(remember.element.checked).toBe(true);
        expect(w.find(".form-switch").exists()).toBe(true);
    });
    it("shows forgot/register links only when their urls are given", () => {
        expect(mount(CsgtLogin, { props: base }).findAll("a")).toHaveLength(0);
        const w = mount(CsgtLogin, { props: { ...base, forgotUrl: "/forgot", registerUrl: "/register" } });
        expect(w.findAll("a").map((a) => a.attributes("href")).sort()).toEqual(["/forgot", "/register"]);
    });
});

describe("other auth screens", () => {
    it("register asks for name, email, password and confirmation", () => {
        const w = mount(CsgtRegister, { props: { action: "/register", csrf: "t", loginUrl: "/login" } });
        expect(names(w)).toEqual(["name", "email", "password", "password_confirmation"]);
        expect(w.find("a").attributes("href")).toBe("/login");
    });
    it("forgot password asks only for the email and links back to login", () => {
        const w = mount(CsgtForgotPassword, { props: { action: "/password/email", csrf: "t", loginUrl: "/login", status: "ok" } });
        expect(names(w)).toEqual(["email"]);
        expect(w.find("a").attributes("href")).toBe("/login");
        expect(w.find(".alert").text()).toBe("ok");
    });
    it("reset password carries the token and prefills the email", () => {
        const w = mount(CsgtResetPassword, { props: { action: "/password/reset", csrf: "t", token: "abc", email: "a@x.com" } });
        expect(w.find("input[name=token]").element.value).toBe("abc");
        expect(w.find("input[name=email]").element.value).toBe("a@x.com");
        expect(names(w)).toEqual(["email", "password", "password_confirmation"]);
    });
    it("reset password prefers the old email after a failed attempt", () => {
        const w = mount(CsgtResetPassword, { props: { action: "/r", token: "abc", email: "a@x.com", old: { email: "b@x.com" } } });
        expect(w.find("input[name=email]").element.value).toBe("b@x.com");
    });
    it("confirm password asks only for the password and can link to forgot", () => {
        const w = mount(CsgtConfirmPassword, { props: { action: "/password/confirm", csrf: "t", forgotUrl: "/forgot" } });
        expect(names(w)).toEqual(["password"]);
        expect(w.find("a").attributes("href")).toBe("/forgot");
    });
    it("verify email posts the resend form and shows the resent status", () => {
        const w = mount(CsgtVerifyEmail, { props: { action: "/email/resend", csrf: "t", status: "Enviado" } });
        expect(w.find("form").attributes("action")).toBe("/email/resend");
        expect(w.find("input[name=_token]").element.value).toBe("t");
        expect(w.find(".alert-success").text()).toBe("Enviado");
    });
});

describe("registration", () => {
    it("install registers the auth components", () => {
        const names = [];
        install({ component: (n) => names.push(n), config: { globalProperties: {} } });
        for (const n of ["csgt-login", "csgt-register", "csgt-forgot-password", "csgt-reset-password", "csgt-confirm-password", "csgt-verify-email"]) {
            expect(names).toContain(n);
        }
    });
});

describe("brand from the guest layout", () => {
    const host = (attrs, inner) => ({ components: { CsgtLayout, CsgtLogin }, template: `<csgt-layout guest ${attrs}>${inner}</csgt-layout>` });
    it("shows the layout's logo and app name in the card without per-view props", () => {
        const w = mount(host('app-name="Mi App" logo="/l.svg"', '<csgt-login action="/login" />'));
        expect(w.find("img").attributes("src")).toBe("/l.svg");
        expect(w.find("img").attributes("alt")).toBe("Mi App");
    });
    it("lets the card's own props win", () => {
        const w = mount(host('app-name="Mi App"', '<csgt-login action="/login" app-name="Otro" />'));
        expect(w.text()).toContain("Otro");
        expect(w.text()).not.toContain("Mi App");
    });
});

describe("split-screen design inside the guest layout", () => {
    const host = (inner, attrs = 'app-name="Mi App" logo="/l.svg"') => ({ components: { CsgtLayout, CsgtLogin, CsgtVerifyEmail }, template: `<csgt-layout guest ${attrs}>${inner}</csgt-layout>` });
    it("shows a brand panel (hidden below lg) with logo and app name next to the form", () => {
        const w = mount(host('<csgt-login action="/login" tagline="Bienvenido" />'));
        const panel = w.find(".bg-primary");
        expect(panel.exists()).toBe(true);
        expect(panel.classes()).toContain("d-none");
        expect(panel.classes()).toContain("d-lg-flex");
        expect(panel.find("img").attributes("src")).toBe("/l.svg");
        expect(panel.text()).toContain("Bienvenido");
        expect(w.find("form").exists()).toBe(true);
    });
    it("repeats the brand above the form for small screens", () => {
        const w = mount(host('<csgt-login action="/login" />'));
        expect(w.find(".d-lg-none img").exists()).toBe(true);
    });
    it("keeps h1 as the single page title and left-aligns it", () => {
        const w = mount(host('<csgt-login action="/login" />'));
        expect(w.findAll("h1")).toHaveLength(1);
        expect(w.find("h1").classes()).not.toContain("text-center");
    });
    it("uses the aside slot in the brand panel", () => {
        const w = mount(host('<csgt-login action="/login"><template #aside><p id="x">extra</p></template></csgt-login>'));
        expect(w.find(".bg-primary #x").exists()).toBe(true);
    });
    it("stays a centered card without a panel outside the guest layout", () => {
        const w = mount(CsgtLogin, { props: base });
        expect(w.find(".bg-primary").exists()).toBe(false);
        expect(w.find(".card").exists()).toBe(true);
    });
});
