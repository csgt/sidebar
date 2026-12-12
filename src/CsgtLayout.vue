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
            aria-labelledby="app-sidebar-title"
            data-bs-theme="dark"
        >
            <div class="offcanvas-header d-flex flex-shrink-0 border-bottom px-3 py-2">
                <SidebarSearch
                    v-model="query"
                    compact
                    class="d-block w-100"
                    controls="app-sidebar-menu"
                    :label="searchLabel"
                    :close-label="closeSearchLabel"
                    :empty-message="emptyMessage"
                    :no-results="noResults"
                >
                    <slot name="sidebar-header">
                        <h2 class="offcanvas-title fs-6 fw-semibold text-body me-auto" id="app-sidebar-title">{{ menuLabel }}</h2>
                    </slot>
                    <template #actions>
                        <button
                            type="button"
                            class="btn-close d-lg-none m-0 p-2"
                            data-bs-dismiss="offcanvas"
                            data-bs-target="#app-sidebar"
                            :aria-label="closeMenuLabel"
                        ></button>
                    </template>
                </SidebarSearch>
            </div>
            <div class="offcanvas-body d-block flex-grow-1 overflow-auto p-3">
                <nav :aria-label="mainMenuLabel">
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
                    :profile-label="profileLabel"
                    :logout-label="logoutLabel"
                />
            </slot>
        </aside>

        <div class="app-page d-flex flex-column flex-grow-1">
            <header class="navbar sticky-top bg-body border-bottom">
                <div class="container-fluid">
                    <button
                        ref="toggle"
                        id="app-sidebar-toggle"
                        class="navbar-toggler csgt-sidebar-toggle me-2"
                        type="button"
                        aria-controls="app-sidebar"
                        :aria-label="menuLabel"
                        :aria-expanded="String(expanded)"
                        @click="toggleSidebar"
                    >
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <slot name="brand">
                        <span class="navbar-brand fw-light me-auto">{{ appName }}</span>
                    </slot>
                    <slot name="header-actions"></slot>
                </div>
            </header>
            <main class="flex-grow-1">
                <div class="container-fluid py-3">
                    <div class="row">
                        <div class="col-sm-6">
                            <h3 class="mb-0"><slot name="title"></slot></h3>
                        </div>
                        <div class="col-sm-6">
                            <slot name="breadcrumb"></slot>
                        </div>
                    </div>
                </div>
                <div class="container-fluid pb-3">
                    <slot></slot>
                </div>
            </main>
            <footer class="bg-body border-top px-3 py-3 text-body-secondary">
                <slot name="footer">
                    <div class="d-sm-flex justify-content-between gap-3">
                        <div>
                            <strong>Copyright &copy; {{ years }}
                                <a v-if="companyUrl" :href="companyUrl">{{ company }}</a><template v-else>{{ company }}</template>.</strong>
                            {{ rightsLabel }}
                        </div>
                        <div v-if="version" class="d-none d-sm-block text-nowrap">
                            <b>{{ versionLabel }}</b> {{ version }}
                        </div>
                    </div>
                </slot>
            </footer>
        </div>
    </div>
</template>

<script>
import { Offcanvas } from "bootstrap";
import CsgtMenu from "./CsgtMenu.vue";
import CsgtAccountMenu from "./CsgtAccountMenu.vue";
import SidebarSearch from "./SidebarSearch.vue";
import { filterNodes } from "./menu.js";

export default {
    name: "CsgtLayout",
    components: { CsgtMenu, CsgtAccountMenu, SidebarSearch },
    props: {
        appName: { type: String, default: "" },
        user: { type: Object, default: null },
        menu: { type: Array, default: () => [] },
        profileUrl: { type: String, default: "/profile" },
        logoutUrl: { type: String, default: "/logout" },
        csrf: { type: String, default: "" },
        profileActive: { type: Boolean, default: false },
        guest: { type: Boolean, default: false },
        company: { type: String, default: "" },
        companyUrl: { type: String, default: "" },
        version: { type: String, default: "" },
        year: { type: Number, default: () => new Date().getFullYear() },
        menuLabel: { type: String, default: "Menú" },
        mainMenuLabel: { type: String, default: "Menú principal" },
        closeMenuLabel: { type: String, default: "Cerrar menú" },
        searchLabel: { type: String, default: "Buscar en el menú" },
        closeSearchLabel: { type: String, default: "Cerrar búsqueda" },
        emptyMessage: { type: String, default: "No hay elementos que coincidan." },
        profileLabel: { type: String, default: "Perfil" },
        logoutLabel: { type: String, default: "Cerrar sesión" },
        rightsLabel: { type: String, default: "Todos los derechos reservados." },
        versionLabel: { type: String, default: "Versión" },
    },
    data() {
        return { query: "", collapsed: false, desktop: true, drawerOpen: false };
    },
    computed: {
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
        years() {
            return this.year === 2025 ? "2025" : "2025-" + this.year;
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
