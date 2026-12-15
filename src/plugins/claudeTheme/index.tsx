/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 eggs
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";
import { createRoot, React, useEffect } from "@webpack/common";
import type { Root } from "react-dom/client";

import managedStyle from "./styles.css?managed";

const settings = definePluginSettings({
    roundedNone: {
        type: OptionType.BOOLEAN,
        description: "Disable border radius on all components",
        default: false
    }
});

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function SyncClass() {
    const { roundedNone } = settings.use(["roundedNone"]);
    useEffect(() => {
        document.body.classList.toggle("vc-claude-no-round", roundedNone);
    }, [roundedNone]);
    return null;
}

export default definePlugin({
    name: "ClaudeTheme",
    description: "Claude Dark theme for Discord",
    tags: ["Appearance"],
    authors: [{ name: "eggs", id: 0n }],
    settings,
    managedStyle,

    start() {
        container = document.createElement("div");
        container.style.display = "none";
        document.body.appendChild(container);
        root = createRoot(container);
        root.render(<SyncClass />);
    },

    stop() {
        root?.unmount();
        root = null;
        container?.remove();
        container = null;
        document.body.classList.remove("vc-claude-no-round");
    }
});
