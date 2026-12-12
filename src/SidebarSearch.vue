<template>
    <div @keydown.esc="handleEscape">
        <div v-if="compact" class="d-flex align-items-center justify-content-end gap-2">
            <slot></slot>
            <button
                ref="toggle"
                type="button"
                class="btn csgt-sidebar-search-toggle"
                :aria-label="expanded ? closeLabel : label"
                :title="expanded ? closeLabel : label"
                :aria-expanded="String(expanded)"
                :aria-controls="controls + '-search'"
                @click="toggleSearch"
            >
                <span class="csgt-sidebar-search-icon" aria-hidden="true"></span>
            </button>
            <slot name="actions"></slot>
        </div>
        <div v-show="!compact || expanded" :id="controls + '-search'" :class="compact ? 'mt-2' : 'mb-3'" role="search">
            <label class="d-block">
                <span class="visually-hidden">{{ label }}</span>
                <input
                    ref="input"
                    :value="modelValue"
                    type="search"
                    :class="compact ? 'form-control rounded-3' : 'form-control form-control-sm'"
                    :placeholder="label"
                    :aria-controls="controls"
                    @input="$emit('update:modelValue', $event.target.value)"
                >
            </label>
            <div role="status">
                <div v-if="noResults" class="mt-2 small text-body-secondary">{{ emptyMessage }}</div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: "SidebarSearch",
    props: {
        modelValue: { type: String, default: "" },
        controls: { type: String, required: true },
        label: { type: String, default: "Buscar en el menú" },
        closeLabel: { type: String, default: "Cerrar búsqueda" },
        emptyMessage: { type: String, default: "No hay elementos que coincidan." },
        noResults: { type: Boolean, default: false },
        compact: { type: Boolean, default: false },
    },
    emits: ["update:modelValue"],
    data() {
        return { expanded: false };
    },
    methods: {
        toggleSearch() {
            if (this.expanded) {
                this.expanded = false;
                this.$emit("update:modelValue", "");
                this.$refs.toggle.focus();
                return;
            }
            this.expanded = true;
            this.$nextTick(() => this.$refs.input.focus());
        },
        handleEscape(event) {
            if (this.compact && this.expanded) {
                event.preventDefault();
                event.stopPropagation();
                this.toggleSearch();
            } else if (this.modelValue) {
                event.preventDefault();
                event.stopPropagation();
                this.$emit("update:modelValue", "");
            }
        },
    },
};
</script>
