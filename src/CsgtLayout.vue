<template>
    <div v-if="guest" class="d-flex min-vh-100 align-items-center justify-content-center">
        <slot></slot>
    </div>
    <div v-else class="d-lg-flex min-vh-100">
        <aside
            ref="sidebar"
            id="app-sidebar"
            class="csgt-sidebar offcanvas-lg offcanvas-start sticky-lg-top d-lg-flex flex-lg-column flex-shrink-0 bg-body-tertiary"
            :class="{ 'csgt-sidebar-collapsed': collapsed }"
            :inert="isInert ? '' : null"
            tabindex="-1"
            :aria-label="texts.menu"
            data-bs-theme="dark"
        >
            <div class="offcanvas-header csgt-sidebar-header d-flex align-items-center flex-shrink-0 border-bottom px-3 py-2">
                <SidebarSearch
                    v-model="query"
                    compact
                    class="d-block w-100"
                    controls="app-sidebar-menu"
                    :label="texts.search"
                    :close-label="texts.closeSearch"
                    :empty-message="texts.empty"
                    :no-results="noResults"
                >
                    <div class="offcanvas-title fs-6 fw-semibold text-body me-auto" id="app-sidebar-title">
                        <slot name="brand">
                            <img v-if="logo" :src="logo" :alt="appName" class="d-block img-fluid" style="max-height: 2rem">
                            <template v-else>{{ appName }}</template>
                        </slot>
                    </div>
                    <template #actions>
                        <button
                            type="button"
                            class="btn-close d-lg-none m-0 p-2"
                            data-bs-dismiss="offcanvas"
                            data-bs-target="#app-sidebar"
                            :aria-label="texts.closeMenu"
                        ></button>
                    </template>
                </SidebarSearch>
            </div>
            <div class="offcanvas-body d-block flex-grow-1 overflow-auto p-2">
                <nav :aria-label="texts.mainMenu">
                    <slot name="menu">
                        <CsgtMenu id="app-sidebar-menu" :nodes="filtered" :force-open="query.trim() !== ''" />
                    </slot>
                </nav>
            </div>
            <slot name="sidebar-footer">
                <CsgtAccountMenu
                    v-if="user"
                    :user="user"
                    :profile-url="profileUrl"
                    :logout-url="logoutUrl"
                    :csrf="csrf"
                    :profile-active="profileActive"
                    :profile-label="texts.profile"
                    :logout-label="texts.logout"
                />
            </slot>
        </aside>

        <div class="app-page d-flex flex-column flex-grow-1">
            <header class="navbar csgt-topbar sticky-top bg-body border-bottom">
                <div class="container-fluid">
                    <button
                        ref="toggle"
                        id="app-sidebar-toggle"
                        class="navbar-toggler csgt-sidebar-toggle me-2"
                        type="button"
                        aria-controls="app-sidebar"
                        :aria-label="texts.menu"
                        :aria-expanded="String(expanded)"
                        @click="toggleSidebar"
                    >
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="ms-auto d-flex align-items-center gap-2">
                        <slot name="header-actions"></slot>
                    </div>
                </div>
            </header>
            <main class="flex-grow-1">
                <div class="container-fluid py-3">
                    <div class="row">
                        <div class="col-sm-6">
                            <h3 class="mb-0"><slot name="title"></slot></h3>
                        </div>
                        <div class="col-sm-6 d-sm-flex justify-content-sm-end">
                            <slot name="breadcrumb"></slot>
                        </div>
                    </div>
                </div>
                <div class="container-fluid pb-3">
                    <slot></slot>
                </div>
            </main>
            <footer v-if="$slots.footer" class="bg-body border-top px-3 py-3 text-body-secondary">
                <slot name="footer"></slot>
            </footer>
        </div>
    </div>
</template>

<script>
import { computed } from "vue";
import { Offcanvas } from "bootstrap";
import CsgtMenu from "./CsgtMenu.vue";
import CsgtAccountMenu from "./CsgtAccountMenu.vue";
import SidebarSearch from "./SidebarSearch.vue";
import { filterNodes } from "./menu.js";
import { t, setMessages } from "./i18n.js";

export default {
    name: "CsgtLayout",
    components: { CsgtMenu, CsgtAccountMenu, SidebarSearch },
    props: {
        appName: { type: String, default: "" },
        logo: { type: String, default: "" },
        user: { type: Object, default: null },
        menu: { type: Array, default: () => [] },
        profileUrl: { type: String, default: "/profile" },
        logoutUrl: { type: String, default: "/logout" },
        csrf: { type: String, default: "" },
        profileActive: { type: Boolean, default: false },
        guest: { type: Boolean, default: false },
        translations: { type: Object, default: null },
        menuLabel: { type: String, default: "" },
        mainMenuLabel: { type: String, default: "" },
        closeMenuLabel: { type: String, default: "" },
        searchLabel: { type: String, default: "" },
        closeSearchLabel: { type: String, default: "" },
        emptyMessage: { type: String, default: "" },
        profileLabel: { type: String, default: "" },
        logoutLabel: { type: String, default: "" },
    },
    provide() {
        // Lets the auth screens (rendered inside the guest layout) show the logo / app name.
        return { csgtBrand: computed(() => ({ appName: this.appName, logo: this.logo, guest: this.guest })) };
    },
    watch: {
        translations: {
            immediate: true,
            handler(value) {
                if (value) {
                    setMessages(value);
                }
            },
        },
    },
    data() {
        return { query: "", collapsed: false, desktop: true, drawerOpen: false };
    },
    computed: {
        texts() {
            return {
                menu: this.menuLabel || t("Menu"),
                mainMenu: this.mainMenuLabel || t("Main menu"),
                closeMenu: this.closeMenuLabel || t("Close menu"),
                search: this.searchLabel || t("Search menu"),
                closeSearch: this.closeSearchLabel || t("Close search"),
                empty: this.emptyMessage || t("No matching items."),
                profile: this.profileLabel || t("Profile"),
                logout: this.logoutLabel || t("Log out"),
            };
        },
        filtered() {
            return filterNodes(this.menu, this.query);
        },
        noResults() {
            return this.query.trim() !== "" && this.filtered.length === 0;
        },
        isInert() {
            return this.desktop && this.collapsed;
        },
        expanded() {
            return this.desktop ? !this.collapsed : this.drawerOpen;
        },
    },
    mounted() {
        if (this.guest) {
            return;
        }
        this.media = window.matchMedia("(min-width: 992px)");
        this.desktop = this.media.matches;
        this.media.addEventListener("change", this.onMedia);
        const aside = this.$refs.sidebar;
        aside.addEventListener("shown.bs.offcanvas", this.onShown);
        aside.addEventListener("hidden.bs.offcanvas", this.onHidden);
    },
    beforeUnmount() {
        if (this.media) {
            this.media.removeEventListener("change", this.onMedia);
        }
        const aside = this.$refs.sidebar;
        if (aside) {
            aside.removeEventListener("shown.bs.offcanvas", this.onShown);
            aside.removeEventListener("hidden.bs.offcanvas", this.onHidden);
        }
    },
    methods: {
        onMedia() {
            this.desktop = this.media.matches;
        },
        onShown() {
            this.drawerOpen = true;
        },
        onHidden() {
            this.drawerOpen = false;
            if (!this.desktop) {
                this.$refs.toggle.focus();
            }
        },
        toggleSidebar() {
            if (this.desktop) {
                this.collapsed = !this.collapsed;
            } else {
                Offcanvas.getOrCreateInstance(this.$refs.sidebar).toggle(this.$refs.toggle);
            }
        },
    },
};
</script>
