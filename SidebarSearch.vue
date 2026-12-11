<template>
    <div class="mb-3" role="search">
        <label class="d-block">
            <span class="visually-hidden">{{ label }}</span>
            <input
                v-model="query"
                type="search"
                class="form-control form-control-sm"
                :placeholder="label"
                :aria-controls="menuId"
                @keydown.esc="clearWithEscape"
            >
        </label>
        <div role="status">
            <div v-if="noResults" class="mt-2 small text-body-secondary">{{ emptyMessage }}</div>
        </div>
    </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from "vue";

const props = defineProps({
    menuId: { type: String, required: true },
    label: { type: String, default: "Search menu" },
    emptyMessage: { type: String, default: "No matching menu items." },
});

const query = ref("");
const noResults = ref(false);
let entries;

function normalize(text) {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function readEntries(list) {
    return Array.from(list.children, (item) => {
        const control = item.querySelector(":scope > .nav-link, :scope > form > .nav-link");
        const submenu = control?.matches('[data-bs-toggle="collapse"]')
            ? item.querySelector(":scope > ul")
            : null;

        return {
            item,
            control,
            label: normalize(control?.textContent ?? ""),
            hidden: item.classList.contains("d-none"),
            submenu,
            expanded: submenu && control.getAttribute("aria-expanded"),
            children: submenu ? readEntries(submenu) : [],
        };
    });
}

function filterEntries(entries, terms, parentMatches = false) {
    let hasMatches = false;

    for (const { item, control, label, hidden, submenu, children } of entries) {
        const matches = !hidden && (parentMatches || terms.every((term) => label.includes(term)));
        const descendantMatches = filterEntries(children, terms, matches);
        const visible = !hidden && (matches || descendantMatches);
        item.classList.toggle("d-none", !visible);

        if (submenu) {
            // Keep Bootstrap's saved accordion state while showing every matching branch.
            control.removeAttribute("data-bs-toggle");
            control.setAttribute("aria-disabled", "true");
            control.setAttribute("aria-expanded", String(visible));
            control.classList.toggle("collapsed", !visible);
            for (const utility of ["d-flex", "h-auto", "overflow-visible"]) {
                submenu.classList.toggle(utility, visible);
            }
        }

        hasMatches ||= visible;
    }

    return hasMatches;
}

function restoreEntries(entries) {
    for (const { item, control, hidden, submenu, expanded, children } of entries) {
        item.classList.toggle("d-none", hidden);
        if (submenu) {
            submenu.classList.remove("d-flex", "h-auto", "overflow-visible");
            control.removeAttribute("aria-disabled");
            control.setAttribute("data-bs-toggle", "collapse");
            control.setAttribute("aria-expanded", expanded);
            control.classList.toggle("collapsed", expanded !== "true");
            restoreEntries(children);
        }
    }
}

function reset() {
    if (entries) {
        restoreEntries(entries);
        entries = undefined;
    }
    noResults.value = false;
}

function clearWithEscape(event) {
    if (query.value) {
        event.stopPropagation();
        query.value = "";
    }
}

watch(query, (value) => {
    const search = normalize(value);
    if (!search) {
        reset();
        return;
    }

    const menu = document.getElementById(props.menuId);
    if (menu) {
        entries ??= readEntries(menu);
        noResults.value = !filterEntries(entries, search.split(/\s+/));
    }
});

onBeforeUnmount(reset);
</script>
