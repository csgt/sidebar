# Changelog

## 5.1.0

### Added
- Translations follow Laravel's convention. Components call `t('Email Address')` (also `$t` in templates), which looks the English source string up in the messages of the current locale and returns the key itself when there is none, like `__()`. Pass the messages to `<csgt-layout :translations="...">` (the guest layout too, so the auth screens are translated), or to `app.use(CsgtSidebar, { messages })`. `t` and `setMessages` are exported.
- The `csgt/ui` stubs fill `translations` from `lang/<locale>.json`, so all texts live in the same Laravel lang files and no `labels` or `*-label` props are needed any more.

### Changed
- Default texts are now the English keys instead of Spanish: an app that passes no `translations` and no label props shows English. Apps scaffolded with `ui:auth` already have the Spanish translations in `lang/es.json`.
- Translation keys used by the package: `Menu`, `Main menu`, `Close menu`, `Search menu`, `Close search`, `No matching items.`, `Profile`, `Log out`, `Show`, `Hide`, plus the auth texts (`Email Address`, `Password`, `Login`, `Register`, ...; see `src/auth/auth.js`).
- The `*-label`, `empty-message` and `labels` props still work and take precedence over the translations.

## 5.0.0

### Added
- `<csgt-layout>`: the whole app shell (sidebar, menu search, account menu, header, content area, footer) as one Vue 3 component, with slots `brand`, `header-actions`, `menu`, `sidebar-footer`, `title`, `breadcrumb`, `footer` and a default slot. `guest` renders only the default slot, centered.
- `CsgtMenu`, a menu rendered from data (`{label, icon, url, active, children}`, as returned by `Csgt\Utils\Menu::nodes()`), and `CsgtAccountMenu`.
- The desktop collapse, mobile drawer, `inert` and `aria-expanded` handling now live inside the component; apps no longer carry that script in `resources/js/app.js`.
- `logo` prop (image URL) for the sidebar header.
- Text props with Spanish defaults (`menu-label`, `main-menu-label`, `close-menu-label`, `search-label`, `close-search-label`, `empty-message`, `profile-label`, `logout-label`); pass them through `__()` to translate.

- Auth screens: `csgt-login`, `csgt-register`, `csgt-forgot-password`, `csgt-reset-password`, `csgt-confirm-password`, `csgt-verify-email` (plus `csgt-auth-card`, `csgt-auth-form`, `csgt-auth-field`), Bootstrap-only, posting to existing Laravel routes. See the README.
- The guest layout provides `app-name` and `logo` to the auth screens, which render as a split screen there (brand panel + form) and as a centered card elsewhere. `tagline` prop and `aside` slot fill the brand panel. The password show/hide button is an icon-only Font Awesome button (`fa-eye` / `fa-eye-slash`); the `show`/`hide` labels are its accessible name and tooltip, so the app must load the `fas` icon set.

### Changed (breaking)
- The top bar and the sidebar header share one height (`--csgt-topbar-height`, default `3.5rem`, border included) so their bottom borders align. The sidebar header grows only while the search field is open.
- The sidebar body uses `p-2` instead of `p-3`, giving dense menus more room.
- The sidebar header shows the `logo` image, or `app-name` as a fallback, in place of the "Menú" title (customize with the `brand` slot). The top bar no longer shows the app name. The sidebar is labelled with `menu-label` via `aria-label`.
- Vue 2 is no longer supported (`vue ^3.3.0` peer dependency).
- `@csgt/sidebar/vue` now exports a plugin (default, `app.use(...)`) and the components `CsgtLayout`, `CsgtMenu`, `CsgtAccountMenu` and `SidebarSearch`, instead of a bare `SidebarSearch`.
- `SidebarSearch` takes `v-model` and `controls` (instead of `menu-id`) and filters data instead of reading the DOM.
- The menu is no longer server-rendered HTML. Replace `Menu::menu()` and the Blade sidebar with `Menu::nodes()` and `<csgt-layout>`. Use the `menu` slot if you must keep custom menu HTML.
- The footer is a single `footer` slot: there are no `company`, `company-url`, `version` or `year` props. Put the copyright and version text in your Blade.
- Pass `user` and `menu` with `{{ json_encode(...) }}` inside double quotes. Do not use `@json($x, FLAGS)`: it replaces Blade's default escape flags and can let an `&quot;` in a name or label execute code in Vue's template compiler.
- New `@csgt/sidebar/sidebar` export (same file as `sidebar.css`) so a Sass entry can `@import '@csgt/sidebar/sidebar'` and have it inlined after Bootstrap. Importing it with the `.css` extension makes Sass hoist it above Bootstrap.
- The `./compat` and `./compat.css` files are unchanged.
