import { Offcanvas } from "bootstrap";
import { enhanceSidebarMenu } from "./index.js";

export class AdminLteCompatibility {
    static mount(root = document) {
        for (const layout of root.querySelectorAll(".app-wrapper")) {
            const sidebar = layout.querySelector(":scope > .app-sidebar");
            const toggler = layout.querySelector('[data-lte-toggle="sidebar"]');
            if (!sidebar || !toggler || layout.classList.contains("csgt-adminlte-compat")) {
                continue;
            }

            layout.classList.add("csgt-adminlte-compat");
            sidebar.classList.add("csgt-sidebar", "offcanvas-lg", "offcanvas-start");
            sidebar.id ||= "app-sidebar";
            sidebar.tabIndex = -1;
            sidebar.setAttribute("aria-label", sidebar.querySelector("nav")?.getAttribute("aria-label") || "Menu");
            sidebar.querySelector(".sidebar-wrapper")?.classList.add("offcanvas-body", "d-block", "overflow-auto");

            toggler.setAttribute("aria-controls", sidebar.id);
            toggler.setAttribute("aria-label", sidebar.getAttribute("aria-label"));
            layout.querySelectorAll('[data-lte-toggle="treeview"]').forEach(enhanceSidebarMenu);

            const desktop = matchMedia("(min-width: 992px)");
            const drawer = Offcanvas.getOrCreateInstance(sidebar);
            let desktopHidden = sidebar.hidden;
            const sync = () => {
                sidebar.hidden = desktop.matches && desktopHidden;
                const expanded = desktop.matches ? !desktopHidden : sidebar.classList.contains("show");
                toggler.setAttribute("aria-expanded", String(expanded));
            };
            desktop.addEventListener("change", sync);
            sidebar.addEventListener("shown.bs.offcanvas", sync);
            sidebar.addEventListener("hidden.bs.offcanvas", () => {
                sync();
                if (!desktop.matches) {
                    toggler.focus();
                }
            });
            toggler.addEventListener("keydown", (event) => {
                if (event.key === " ") {
                    event.preventDefault();
                    toggler.click();
                }
            });
            toggler.addEventListener("click", (event) => {
                event.preventDefault();
                if (desktop.matches) {
                    desktopHidden = !desktopHidden;
                    sync();
                } else {
                    drawer.toggle(toggler);
                }
            });
            sync();
        }
    }
}
