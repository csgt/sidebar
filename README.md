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
  </csgt-layout>
</div>
```

Pass the data with `{{ json_encode(...) }}` inside double quotes, as above, so Blade HTML-escapes `&`, quotes and `<`. Do not use `@json($x, FLAGS)`: it replaces Blade's default escape flags, and an `&quot;` in a user name or menu label could then execute code in Vue's template compiler.

Menu nodes are `{label, icon, url, active, children}`; `Menu::nodes()` from `csgt/utils` builds them (the server decides which leaf is `active`; Vue opens its ancestors). Labels render as text.

Props: `app-name`, `user`, `menu`, `profile-url`, `logout-url`, `csrf`, `profile-active`, `guest`, `company`, `company-url`, `version`, `year`, and text props (`menu-label`, `main-menu-label`, `close-menu-label`, `search-label`, `close-search-label`, `empty-message`, `profile-label`, `logout-label`, `rights-label`, `version-label`) with Spanish defaults.

Slots: `brand`, `header-actions`, `sidebar-header`, `menu` (replaces the data-driven menu, e.g. for custom menu HTML), `sidebar-footer` (replaces the account menu), `title`, `breadcrumb`, `footer`, and the default slot for page content. With `guest`, only the default slot renders, centered (login and similar pages).

The desktop collapse, mobile drawer, `inert` and `aria-expanded` handling live inside the component; no app-side script is needed.

### Upgrading from v4

- Vue 2 is no longer supported.
- `SidebarSearch` takes `v-model` and `controls` instead of `menu-id` and no longer reads the DOM; use it through `csgt-layout` unless you build your own shell.
- `import ... from "@csgt/sidebar/vue"` now exports the plugin and the components (`CsgtLayout`, `CsgtMenu`, `CsgtAccountMenu`, `SidebarSearch`), not a bare `SidebarSearch`.
- Replace `Menu::menu()` HTML and the Blade sidebar with `Menu::nodes()` and `<csgt-layout>`. The compat files (`./compat`, `./compat.css`) are unchanged.

## Publish

Run `./dockerpublish.sh --dry-run` to preview the package using Docker. Run `./dockerpublish.sh` to publish with an npm account that has publish access to the `@csgt` scope. Set `NPM_TOKEN` to authenticate with a token, or sign in when the script prompts you.
