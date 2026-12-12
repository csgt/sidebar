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
                :aria-controls="menuId + '-search'"
                @click="toggleSearch"
            >
                <span class="csgt-sidebar-search-icon" aria-hidden="true"></span>
            </button>
            <slot name="actions"></slot>
        </div>
        <div v-show="!compact || expanded" :id="menuId + '-search'" :class="compact ? 'mt-2' : 'mb-3'" role="search">
            <label class="d-block">
                <span class="visually-hidden">{{ label }}</span>
                <input
                    ref="input"
                    v-model="query"
                    type="search"
                    :class="compact ? 'form-control rounded-3' : 'form-control form-control-sm'"
                    :placeholder="label"
                    :aria-controls="menuId"
                >
            </label>
            <div role="status">
                <div v-if="noResults" class="mt-2 small text-body-secondary">{{ emptyMessage }}</div>
            </div>
        </div>
    </div>
</template>

<script>
// Options API and ES2015 syntax only, so this works with Vue 2.6+ and Vue 3.
function normalize(text) {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function readEntries(list) {
    return Array.prototype.map.call(list.children, function (item) {
        var control = item.querySelector(":scope > .nav-link, :scope > form > .nav-link");
        var submenu = control && control.matches('[data-bs-toggle="collapse"]')
            ? item.querySelector(":scope > ul")
            : null;

        var entry = {
            item: item,
            control: control,
            label: normalize(control ? control.textContent : ""),
            hidden: item.classList.contains("d-none"),
            submenu: submenu,
            expanded: submenu && control.getAttribute("aria-expanded"),
            submenuHidden: submenu && submenu.classList.contains("d-none"),
            children: submenu ? readEntries(submenu) : [],
        };

        if (submenu) {
            entry.toggle = function () {
                setFilteredExpanded(entry, control.getAttribute("aria-expanded") !== "true");
            };
            control.addEventListener("click", entry.toggle);
        }

        return entry;
    });
}

function setFilteredExpanded(entry, expanded) {
    entry.control.setAttribute("aria-expanded", String(expanded));
    entry.control.classList.toggle("collapsed", !expanded);
    entry.submenu.classList.toggle("d-none", !expanded || entry.submenuHidden);
    ["d-flex", "h-auto", "overflow-visible"].forEach(function (utility) {
        entry.submenu.classList.toggle(utility, expanded);
    });
}

function filterEntries(entries, terms, parentMatches) {
    var hasMatches = false;

    entries.forEach(function (entry) {
        var matches = !entry.hidden && (parentMatches || terms.every(function (term) {
            return entry.label.indexOf(term) !== -1;
        }));
        var descendantMatches = filterEntries(entry.children, terms, matches);
        var visible = !entry.hidden && (matches || descendantMatches);
        entry.item.classList.toggle("d-none", !visible);

        if (entry.submenu) {
            // Keep Bootstrap's saved accordion state while showing every matching branch.
            entry.control.removeAttribute("data-bs-toggle");
            setFilteredExpanded(entry, visible);
        }

        hasMatches = hasMatches || visible;
    });

    return hasMatches;
}

function restoreEntries(entries) {
    entries.forEach(function (entry) {
        entry.item.classList.toggle("d-none", entry.hidden);
        if (entry.submenu) {
            entry.submenu.classList.remove("d-flex", "h-auto", "overflow-visible");
            entry.submenu.classList.toggle("d-none", entry.submenuHidden);
            entry.control.removeEventListener("click", entry.toggle);
            entry.control.setAttribute("data-bs-toggle", "collapse");
            entry.control.setAttribute("aria-expanded", entry.expanded);
            entry.control.classList.toggle("collapsed", entry.expanded !== "true");
            restoreEntries(entry.children);
        }
    });
}

export default {
    name: "SidebarSearch",
    props: {
        menuId: { type: String, required: true },
        label: { type: String, default: "Search menu" },
        closeLabel: { type: String, default: "Close search" },
        emptyMessage: { type: String, default: "No matching menu items." },
        compact: { type: Boolean, default: false },
    },
    data: function () {
        return { query: "", noResults: false, expanded: false };
    },
    watch: {
        query: function (value) {
            var search = normalize(value);
            if (!search) {
                this.reset();
                return;
            }

            var menu = document.getElementById(this.menuId);
            if (menu) {
                if (!this.entries) {
                    this.entries = readEntries(menu);
                }
                this.noResults = !filterEntries(this.entries, search.split(/\s+/), false);
            }
        },
    },
    created: function () {
        // Not reactive on purpose: these are DOM references.
        this.entries = undefined;
    },
    // Vue 2 calls beforeDestroy, Vue 3 calls beforeUnmount.
    beforeDestroy: function () {
        this.reset();
    },
    beforeUnmount: function () {
        this.reset();
    },
    methods: {
        reset: function () {
            if (this.entries) {
                restoreEntries(this.entries);
                this.entries = undefined;
            }
            this.noResults = false;
        },
        toggleSearch: function () {
            if (this.expanded) {
                this.expanded = false;
                this.query = "";
                this.$refs.toggle.focus();
                return;
            }

            this.expanded = true;
            this.$nextTick(function () {
                this.$refs.input.focus();
            });
        },
        handleEscape: function (event) {
            if (this.compact && this.expanded) {
                event.preventDefault();
                event.stopPropagation();
                this.toggleSearch();
            } else if (this.query) {
                event.preventDefault();
                event.stopPropagation();
                this.query = "";
            }
        },
    },
};
</script>
