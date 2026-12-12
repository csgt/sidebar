import CsgtLayout from "./CsgtLayout.vue";
import CsgtMenu from "./CsgtMenu.vue";
import CsgtAccountMenu from "./CsgtAccountMenu.vue";
import SidebarSearch from "./SidebarSearch.vue";

export { CsgtLayout, CsgtMenu, CsgtAccountMenu, SidebarSearch };

export function install(app) {
    app.component("csgt-layout", CsgtLayout);
    app.component("csgt-menu", CsgtMenu);
    app.component("csgt-account-menu", CsgtAccountMenu);
    app.component("sidebar-search", SidebarSearch);
}

export default { install };
