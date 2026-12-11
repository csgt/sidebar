let nextId = 0;

function setListId(list) {
    if (list.id) {
        return;
    }

    const document = list.ownerDocument;
    let id;

    do {
        id = `csgt-menu-${++nextId}`;
    } while (document.getElementById(id));

    list.id = id;
}

function enhanceLink(link) {
    link.classList.add("d-flex", "align-items-baseline", "gap-2");

    const label = link.querySelector(":scope > p");
    if (label) {
        label.querySelector(".nav-arrow")?.remove();
        const span = link.ownerDocument.createElement("span");
        span.append(...label.childNodes);
        label.replaceWith(span);
    }
}

function enhanceLevel(list) {
    for (const item of list.children) {
        const link = item.querySelector(":scope > a.nav-link");
        if (!link) {
            continue;
        }

        item.style.removeProperty("margin-left");

        const submenu = item.querySelector(":scope > ul.nav-treeview");
        if (!submenu) {
            enhanceLink(link);
            if (link.classList.contains("active")) {
                link.setAttribute("aria-current", "page");
            }
            continue;
        }

        setListId(list);
        setListId(submenu);
        const isOpen = item.classList.contains("menu-open") ||
            Boolean(submenu.querySelector('a.active, a[aria-current="page"]'));

        submenu.classList.remove("nav-treeview");
        submenu.classList.add("nav", "flex-column", "flex-nowrap", "collapse", "ms-3", "ps-2", "border-start");
        submenu.classList.toggle("show", isOpen);
        submenu.setAttribute("data-bs-parent", `#${CSS.escape(list.id)}`);

        const button = link.ownerDocument.createElement("button");
        button.type = "button";
        button.className = "nav-link w-100 text-start";
        button.classList.toggle("collapsed", !isOpen);
        button.setAttribute("data-bs-toggle", "collapse");
        button.setAttribute("data-bs-target", `#${CSS.escape(submenu.id)}`);
        button.setAttribute("aria-controls", submenu.id);
        button.setAttribute("aria-expanded", String(isOpen));
        button.append(...link.childNodes);
        enhanceLink(button);

        const caret = link.ownerDocument.createElement("span");
        caret.className = "dropdown-toggle ms-auto";
        caret.setAttribute("aria-hidden", "true");
        button.append(caret);

        link.replaceWith(button);
        item.classList.remove("has-treeview", "menu-open");
        enhanceLevel(submenu);
    }
}

export function enhanceSidebarMenu(menu) {
    menu.classList.add("nav", "nav-pills", "flex-column", "flex-nowrap");
    menu.removeAttribute("data-lte-toggle");
    if (menu.getAttribute("role") === "menu") {
        menu.removeAttribute("role");
    }
    enhanceLevel(menu);
}
