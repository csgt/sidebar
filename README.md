# CSGT Sidebar

A responsive Bootstrap 5.3 sidebar for menus rendered by `Csgt\Utils\Menu::menu()` (`csgt/menu` ^9.0.1). The server renders the final markup, with Bootstrap Collapse attributes, carets and open ancestors of the active link, so the package ships styles and an optional search component and no menu script.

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

## Blade layout

Place the drawer alongside the page column. The `lg` breakpoint keeps the sidebar visible on desktop and puts it behind a toggle on smaller screens.

```blade
<div class="d-lg-flex min-vh-100">
    <aside class="csgt-sidebar offcanvas-lg offcanvas-start sticky-lg-top d-lg-flex flex-lg-column flex-shrink-0 bg-body-secondary"
        id="sidebar" tabindex="-1" aria-labelledby="sidebar-title">
        <div class="offcanvas-header">
            <h2 class="offcanvas-title fs-5" id="sidebar-title">Menu</h2>
            <button type="button" class="btn-close" data-bs-dismiss="offcanvas"
                data-bs-target="#sidebar" aria-label="Close menu"></button>
        </div>
        <div class="offcanvas-body d-block flex-grow-1 overflow-auto p-3">
            <nav aria-label="Main navigation">
                <ul data-csgt-sidebar-menu>
                    {!! \Csgt\Utils\Menu::menu() !!}
                </ul>
            </nav>
        </div>
    </aside>
    <div class="flex-grow-1">
        <button type="button" class="btn btn-outline-secondary d-lg-none"
            data-bs-toggle="offcanvas" data-bs-target="#sidebar" aria-controls="sidebar">Menu</button>
        <main>@yield('content')</main>
    </div>
</div>
```

Set `--csgt-sidebar-width` on the drawer to override its default width of `16rem`. Set `data-bs-theme="dark"` on the drawer for a dark color scheme. The menu markup comes from `csgt/menu` ^9.0.1: branch buttons toggle nested `ul.collapse` lists through Bootstrap Collapse, and the `<ul data-csgt-sidebar-menu>` is their accordion parent.

Add `csgt-sidebar-toggle` to a Bootstrap `navbar-toggler` for a smaller hamburger button. In the flex layout above, toggling `csgt-sidebar-collapsed` on the drawer slides it in or out on desktop. Keep the toggle’s `aria-expanded` state and the drawer’s `inert` state in sync with the desktop state.

## Vue search

Import `SidebarSearch` from `@csgt/sidebar/vue` in an app with Vue 2.6+ or Vue 3 and a single-file component compiler (`vue-loader` or `@vitejs/plugin-vue`). Place the component above the menu and pass the list's HTML ID as `menu-id`.

```vue
<SidebarSearch menu-id="sidebar-menu" />
```

Search checks labels at every level, including closed branches. Matches ignore case and accents. A matching section shows its descendants, and a matching link opens its ancestors. Clearing the field restores the previous expansion state. Pass `label` and `empty-message` to translate the field and its status.

Pass `compact` to show an icon button that opens and focuses the search input. Place adjacent content, such as the account name, in the default slot. Press Escape or use the button again to close search, clear the filter and return focus to the button. Pass `close-label` to translate the close action.

## Publish

Run `./dockerpublish.sh --dry-run` to preview the package using Docker. Run `./dockerpublish.sh` to publish with an npm account that has publish access to the `@csgt` scope. Set `NPM_TOKEN` to authenticate with a token, or sign in when the script prompts you.
