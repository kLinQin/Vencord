
import { definePluginSettings } from "@api/Settings";
import { classNameFactory } from "@utils/css";
import definePlugin, { OptionType } from "@utils/types";

import managedStyle from "./styles.css?managed";

const cl = classNameFactory("vc-hide-sidebar-");

const settings = definePluginSettings({
    hidden: {
        type: OptionType.BOOLEAN,
        description: "Start with the channel list hidden",
        default: false
    }
});

const ICONS = {
    eye: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>'
};

let interval: ReturnType<typeof setInterval> | null = null;

function getLeadingBar(): HTMLElement | null {
    const icon = document.querySelector<HTMLElement>("[class*='guildIcon_']");
    if (!icon) return null;
    const bar = icon.closest<HTMLElement>("[class*='bar_']");
    if (!bar) return null;
    return bar.querySelector<HTMLElement>("[class*='leading_']");
}

function updateButton(btn: HTMLButtonElement) {
    btn.innerHTML = settings.store.hidden ? ICONS.eyeOff : ICONS.eye;
}

function applyState() {
    document.body.classList.toggle("vc-hide-sidebar-active", settings.store.hidden);
    for (const btn of document.querySelectorAll<HTMLButtonElement>("." + cl("btn")))
        updateButton(btn);
}

function inject(leading: HTMLElement) {
    if (leading.querySelector("." + cl("btn"))) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = cl("btn");
    btn.title = "Toggle channel list";
    btn.setAttribute("aria-label", "Toggle channel list");
    btn.addEventListener("click", () => {
        settings.store.hidden = !settings.store.hidden;
        applyState();
    });
    leading.prepend(btn);
    updateButton(btn);
}

function scan() {
    const leading = getLeadingBar();
    if (leading) inject(leading);
    applyState();
}

export default definePlugin({
    name: "HideSidebarList",
    description: "Adds a button to toggle the channel list visibility",
    tags: ["Utility"],
    authors: [{ name: "eggs", id: 0n }],
    settings,
    managedStyle,

    start() {
        scan();
        interval = setInterval(scan, 1000);
    },

    stop() {
        if (interval !== null) {
            clearInterval(interval);
            interval = null;
        }
        for (const btn of document.querySelectorAll("." + cl("btn")))
            btn.remove();
        document.body.classList.remove("vc-hide-sidebar-active");
    }
});
