<template>
    <ul :id="id" class="nav nav-pills flex-column flex-nowrap" data-csgt-sidebar-menu>
        <CsgtMenuLevel :nodes="nodes" :menu="api" />
    </ul>
</template>

<script>
import { reactive } from "vue";
import CsgtMenuLevel from "./CsgtMenuLevel.vue";
import { hasActive } from "./menu.js";

// Keys are index paths ("1.0"). Branches containing the active leaf start open.
function initialOpen(nodes, prefix, open) {
    nodes.forEach((node, index) => {
        const key = prefix ? prefix + "." + index : String(index);
        if (node.children && node.children.length) {
            if (hasActive(node)) {
                open[key] = true;
            }
            initialOpen(node.children, key, open);
        }
    });
    return open;
}

export default {
    name: "CsgtMenu",
    components: { CsgtMenuLevel },
    props: {
        nodes: { type: Array, required: true },
        id: { type: String, default: "app-sidebar-menu" },
        forceOpen: { type: Boolean, default: false },
    },
    data() {
        return { open: reactive(initialOpen(this.nodes, "", {})) };
    },
    computed: {
        api() {
            return {
                id: this.id,
                isOpen: (key) => this.forceOpen || this.open[key] === true,
                toggle: (key) => this.toggle(key),
            };
        },
    },
    mounted() {
        // Scroll the sidebar to the active item; on small screens the offcanvas is hidden until opened.
        this.$nextTick(this.scrollToActive);
        this.offcanvas = this.$el.closest(".offcanvas");
        this.offcanvas?.addEventListener("shown.bs.offcanvas", this.scrollToActive);
    },
    beforeUnmount() {
        this.offcanvas?.removeEventListener("shown.bs.offcanvas", this.scrollToActive);
    },
    methods: {
        scrollToActive() {
            this.$el.querySelector("a.active")?.scrollIntoView({ block: "center" });
        },
        toggle(key) {
            if (this.forceOpen) {
                return; // every branch is open while searching; keep the saved state intact
            }
            const opening = !this.open[key] && !this.forceOpen;
            if (!opening) {
                delete this.open[key];
                return;
            }
            // Accordion: close open siblings (and their descendants).
            const cut = key.lastIndexOf(".");
            const parent = cut === -1 ? "" : key.slice(0, cut + 1);
            const depth = key.split(".").length;
            Object.keys(this.open).forEach((other) => {
                if (other !== key && other.startsWith(parent) && other.split(".").length >= depth) {
                    const sibling = other.split(".").slice(0, depth).join(".");
                    if (sibling !== key) {
                        delete this.open[other];
                    }
                }
            });
            this.open[key] = true;
        },
    },
};
</script>
