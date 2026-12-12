<template>
    <li v-for="(node, index) in nodes" :key="rowKey(node)" class="nav-item">
        <template v-if="node.children && node.children.length">
            <button
                type="button"
                class="nav-link w-100 text-start d-flex align-items-baseline gap-2"
                :class="{ collapsed: !isOpen(index) }"
                :aria-controls="branchId(index)"
                :aria-expanded="String(isOpen(index))"
                @click="menu.toggle(key(index))"
            >
                <i v-if="node.icon" class="nav-icon" :class="node.icon"></i>
                <span>{{ node.label }}</span>
                <span class="dropdown-toggle ms-auto" aria-hidden="true"></span>
            </button>
            <ul
                :id="branchId(index)"
                class="nav flex-column flex-nowrap collapse ms-3 ps-2 border-start"
                :class="{ show: isOpen(index) }"
            >
                <CsgtMenuLevel :nodes="node.children" :path="key(index)" :menu="menu" />
            </ul>
        </template>
        <a
            v-else
            :href="node.url || '#'"
            class="nav-link d-flex align-items-baseline gap-2"
            :class="{ active: node.active }"
            :aria-current="node.active ? 'page' : null"
        >
            <i v-if="node.icon" class="nav-icon" :class="node.icon"></i>
            <span>{{ node.label }}</span>
        </a>
    </li>
</template>

<script>
export default {
    name: "CsgtMenuLevel",
    props: {
        nodes: { type: Array, required: true },
        path: { type: String, default: "" },
        menu: { type: Object, required: true },
    },
    methods: {
        // Stable keys: rows must not be reused across different items (Font Awesome swaps <i> for <svg>).
        rowKey(node) {
            return (node.url || "") + "|" + node.label;
        },
        key(index) {
            return this.path ? this.path + "." + index : String(index);
        },
        branchId(index) {
            return this.menu.id + "-branch-" + this.key(index).replace(/\./g, "-");
        },
        isOpen(index) {
            return this.menu.isOpen(this.key(index));
        },
    },
};
</script>
