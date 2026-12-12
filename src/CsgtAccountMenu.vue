<template>
    <div class="csgt-sidebar-account flex-shrink-0">
        <div class="dropup">
            <button
                type="button"
                class="btn csgt-sidebar-account-toggle w-100 d-flex align-items-center gap-2 text-start"
                id="app-sidebar-account"
                data-bs-toggle="dropdown"
                data-bs-display="static"
                aria-expanded="false"
                aria-controls="app-sidebar-account-menu"
            >
                <span class="csgt-sidebar-account-avatar" aria-hidden="true">{{ initial }}</span>
                <span class="flex-grow-1 overflow-hidden">
                    <span class="d-block small fw-semibold text-truncate" :title="user.name">{{ user.name }}</span>
                    <span class="d-block small text-body-secondary text-truncate" :title="user.email">{{ user.email }}</span>
                </span>
                <i class="fas fa-chevron-down csgt-sidebar-account-chevron" aria-hidden="true"></i>
            </button>
            <ul class="dropdown-menu shadow" id="app-sidebar-account-menu" aria-labelledby="app-sidebar-account">
                <li>
                    <a
                        :href="profileUrl"
                        class="dropdown-item d-flex align-items-center gap-2"
                        :class="{ active: profileActive }"
                        :aria-current="profileActive ? 'page' : null"
                    >
                        <i class="fas fa-user fa-fw" aria-hidden="true"></i><span>{{ texts.profile }}</span>
                    </a>
                </li>
                <li>
                    <form :action="logoutUrl" method="post">
                        <input type="hidden" name="_token" :value="csrf">
                        <button type="submit" class="dropdown-item d-flex align-items-center gap-2">
                            <i class="fas fa-sign-out-alt fa-fw" aria-hidden="true"></i><span>{{ texts.logout }}</span>
                        </button>
                    </form>
                </li>
            </ul>
        </div>
    </div>
</template>

<script>
import { t } from "./i18n.js";

export default {
    name: "CsgtAccountMenu",
    props: {
        user: { type: Object, default: () => ({}) },
        profileUrl: { type: String, default: "/profile" },
        logoutUrl: { type: String, default: "/logout" },
        csrf: { type: String, default: "" },
        profileLabel: { type: String, default: "" },
        logoutLabel: { type: String, default: "" },
        profileActive: { type: Boolean, default: false },
    },
    computed: {
        texts() {
            return {
                profile: this.profileLabel || t("Profile"),
                logout: this.logoutLabel || t("Log out"),
            };
        },
        initial() {
            const name = String(this.user.name ?? "").trim();
            return name ? name.charAt(0).toUpperCase() : "?";
        },
    },
};
</script>
