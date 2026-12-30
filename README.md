# CSGT Sidebar

A responsive Bootstrap 5.3 sidebar and Vue 3 layout shell for CSGT apps. `<csgt-layout>` renders the sidebar, menu search, account menu, header, content area and footer from a JSON menu (`Csgt\Utils\Menu::nodes()`), with a slot for every region.

## JavaScript and CSS

Install with `npm install @csgt/sidebar`. Bootstrap 5.3 is installed with it. Use the package's Bootstrap stylesheet or your existing Bootstrap Sass build.

```js
import "bootstrap";
import "@csgt/sidebar/bootstrap.css";
import "@csgt/sidebar/sidebar.css";
```

Load the full Bootstrap JavaScript (`import "bootstrap"`). Do not combine it with `@csgt/sidebar/plugins`: that entry point is a second copy of Collapse and Offcanvas, and loading both makes menu headers toggle twice. Use `plugins` only when nothing else imports Bootstrap. The sidebar uses the icons already supplied by your application.

## Existing AdminLTE 4 layouts

Keep your existing Blade layout, Bootstrap Sass, Font Awesome imports, and Vue setup. Replace the AdminLTE JavaScript and Sass imports with the optional compatibility files.

```js
import { AdminLteCompatibility } from "@csgt/sidebar/compat";
import "@csgt/sidebar/compat.css";

// Run this after mounting Vue if it renders the layout.
AdminLteCompatibility.mount();
```

The compatibility files handle the CSGT `app-wrapper` shell, legacy sidebar toggle, and role header controls (the menu itself comes from `csgt/menu` ^9.0.1). The sidebar can be hidden on desktop and opens as a Bootstrap drawer on mobile. This stylesheet already includes the sidebar styles. If your existing entry imports Bootstrap JavaScript, the compatibility module shares that import. For a layout without a Bootstrap stylesheet, also import `@csgt/sidebar/bootstrap.css`.

If only your role editor still uses the legacy `card-tools` and `btn-tool` classes, import `@csgt/sidebar/compat.css` in place of `@csgt/sidebar/sidebar.css`. The stylesheet will style those controls without initializing the legacy layout.

## Vue layout (v5)

See [CHANGELOG.md](CHANGELOG.md) for the breaking changes from v4.

### Upgrade route

1. **AdminLTE 4 layouts:** use the compatibility files above (quick path) and drop `admin-lte`.
2. **v4 server-rendered layout** (`csgt/menu` ^9, `Menu::menu()` HTML, `data-csgt-sidebar-menu`): move to v5 with `composer update csgt/utils csgt/menu csgt/ui`, `npm install @csgt/sidebar@^5` and `php artisan ui:auth sidebar --force`. `layouts/app.blade.php` shrinks to one `<csgt-layout>`; the menu comes from `Menu::nodes()` (`csgt/utils` ^10.1). Vue 3 is required.
3. **Custom menu HTML:** keep it in the `#menu` slot.

The `csgt/ui` README has the full checklist (Sass entry, `app.use(CsgtSidebar)`, `lang` path, email verification routes).

v5 is Vue 3 only and replaces the hand-written Blade layout with one component. The server sends data (the menu tree and the user) and Vue renders everything: sidebar, search, account menu, header, content area and footer.

```js
import "bootstrap";
import "@csgt/sidebar/bootstrap.css";
import "@csgt/sidebar/sidebar.css";
import { createApp } from "vue";
import CsgtSidebar from "@csgt/sidebar/vue";

const app = createApp();
app.use(CsgtSidebar); // registers csgt-layout, csgt-menu, csgt-account-menu, sidebar-search
app.mount("#app");
```

```blade
<div id="app">
  <csgt-layout app-name="{{ config('app.name') }}"
      :user="{{ json_encode(auth()->user()->only(['name', 'email']), JSON_INVALID_UTF8_SUBSTITUTE) }}"
      :menu="{{ json_encode(\Csgt\Utils\Menu::nodes(), JSON_INVALID_UTF8_SUBSTITUTE) }}"
      profile-url="{{ route('profile.index') }}" logout-url="{{ route('logout') }}" csrf="{{ csrf_token() }}">
    <template #title>@yield('title')</template>
    <template #breadcrumb>@yield('breadcrumb')</template>
    @yield('content')
    <template #footer>© {{ date('Y') }} {{ config('app.name') }}</template>
  </csgt-layout>
</div>
```

Pass the data with `{{ json_encode(...) }}` inside double quotes, as above, so Blade HTML-escapes `&`, quotes and `<`. Do not use `@json($x, FLAGS)`: it replaces Blade's default escape flags, and an `&quot;` in a user name or menu label could then execute code in Vue's template compiler.

Menu nodes are `{label, icon, url, active, children}`; `Menu::nodes()` from `csgt/utils` builds them (the server decides which leaf is `active`; Vue opens its ancestors). Labels render as text.

Props: `app-name`, `logo` (image URL), `user`, `menu`, `profile-url`, `logout-url`, `csrf`, `profile-active`, `guest`, `translations` (the messages of the current locale, see below) and optional text props (`menu-label`, `main-menu-label`, `close-menu-label`, `search-label`, `close-search-label`, `empty-message`, `profile-label`, `logout-label`) that override a single text. Menu labels are already translated by `Menu::nodes()`.

### Translations

Texts follow Laravel's convention: the English string is the key (`Email Address`, `Log out`, `Search menu`, ...) and `lang/<locale>.json` holds the translation; a missing key shows the key itself. Pass the locale's messages once, in the layout (the `csgt/ui` stub does this from `lang/<locale>.json`):

```blade
<csgt-layout :translations="{{ json_encode((object) $translations) }}"> ...
```

or `app.use(CsgtSidebar, { messages })`. Your own components can use `$t('Some key')` or `import { t } from "@csgt/sidebar/vue"`. The keys the package uses are listed in the CHANGELOG.

Slots: `brand` (top of the sidebar; defaults to the `logo` image, or `app-name` as text when there is no logo; the top bar shows no app name), `header-actions` (right side of the top bar), `menu` (replaces the data-driven menu, e.g. for custom menu HTML), `sidebar-footer` (replaces the account menu), `title`, `breadcrumb`, `footer` (the whole footer; the `<footer>` element only renders when you fill it, so company, version and copyright text live in your Blade), and the default slot for page content. With `guest`, only the default slot renders, centered (login and similar pages).

The desktop collapse, mobile drawer, `inert` and `aria-expanded` handling live inside the component; no app-side script is needed.

### Auth screens

`csgt-login`, `csgt-register`, `csgt-forgot-password`, `csgt-reset-password`, `csgt-confirm-password` and `csgt-verify-email` render the login-style screens with Bootstrap classes only (floating labels, a password show/hide button, an `alert` for status, a spinner on submit). They post a normal HTML form to your existing Laravel routes, so controllers and validation do not change. Inside `<csgt-layout guest>` they render as a split screen: a brand panel (logo or app name, optional `tagline`, optional `aside` slot) on the left from `lg` up, and a roomy left-aligned form on the right; below `lg` the brand sits above the form. Every auth screen takes an `error` slot, rendered under the status alert, for a custom message such as a flashed OAuth error (put your own `alert alert-danger` in it). `csgt-login` also has a `providers` slot rendered under the form after an "or" divider (one `d-grid` column), for social/SSO buttons: In Laravel, drop `<template #providers>…</template>` into `resources/views/auth/slots/csgt-login.blade.php`; the `component` view includes `auth.slots.<component>` when it exists. Plain Vue: `<csgt-login ...><template #providers><a href="/auth/google" class="btn btn-outline-secondary">Google</a></template></csgt-login>`. Outside the guest layout (for example the verify page inside the app) they render as a centered card. The guest layout supplies the logo and app name.

Set `allow-username` on `<csgt-login>` to accept usernames and email addresses. The field still posts as `email`. Translate `Username or Email Address` or override `labels.usernameOrEmail`. Other auth screens keep their email validation.

Props (all screens): `tagline`, `action`, `csrf`, `errors` (`(object) $errors->getMessages()`), `old` (`(object) old()`), `status`, `labels`, plus `forgot-url` / `register-url` (login), `login-url` (register, forgot), `token` / `email` (reset), `forgot-url` (confirm). Texts come from the translations (see above); `labels` is optional and overrides single texts. Pass data with `{{ json_encode(...) }}` in double quotes, never `@json($x, FLAGS)`.

## Publish

Run `./dockerpublish.sh --dry-run` to preview the package using Docker. Run `./dockerpublish.sh` to publish with an npm account that has publish access to the `@csgt` scope. Set `NPM_TOKEN` to authenticate with a token, or sign in when the script prompts you.
