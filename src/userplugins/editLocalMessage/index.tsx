import { definePluginSettings } from "@api/Settings";
import { findGroupChildrenByChildId, NavContextMenuPatchCallback } from "@api/ContextMenu";
import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";
import { Message } from "@vencord/discord-types";
import { PencilIcon } from "@components/index";
import { Modal, Menu, openModal, Parser, TextArea, useState } from "@webpack/common";

const settings = definePluginSettings({}).withPrivateSettings<{
    edits?: Record<string, string>;
}>();

function openEditModal(message: Message) {
    const key = message.channel_id + ":" + message.id;
    const current = settings.plain.edits?.[key] ?? message.content;

    openModal(modalProps => <EditModal
        modalProps={modalProps}
        messageKey={key}
        initialText={current}
    />);
}

function EditModal({ modalProps, messageKey, initialText }: {
    modalProps: any;
    messageKey: string;
    initialText: string;
}) {
    const [text, setText] = useState(initialText);

    return (
        <Modal
            {...modalProps}
            title="Edit Local Message"
            actions={[
                {
                    text: "Cancel",
                    variant: "secondary",
                    onClick: modalProps.onClose
                },
                {
                    text: "Reset",
                    variant: "secondary",
                    onClick: () => {
                        const edits = settings.store.edits ?? {};
                        delete edits[messageKey];
                        modalProps.onClose();
                    }
                },
                {
                    text: "Save",
                    variant: "primary",
                    onClick: () => {
                        settings.store.edits ??= {};
                        settings.store.edits[messageKey] = text;
                        modalProps.onClose();
                    }
                }
            ]}
        >
            <TextArea value={text} onChange={setText} autosize />
        </Modal>
    );
}

const messageContextMenu: NavContextMenuPatchCallback = (children, props: { message?: Message; }) => {
    const message = props?.message;
    if (!message || !message.content) return;

    const group = findGroupChildrenByChildId("copy-text", children);
    if (!group) return;

    group.push(
        <Menu.MenuItem
            id="vc-edit-local-message"
            label="Edit Local Message"
            icon={PencilIcon}
            leadingAccessory={{ type: "icon", icon: PencilIcon }}
            action={() => openEditModal(message)}
        />
    );
};

export default definePlugin({
    name: "EditLocalMessage",
    description: "Edit how messages appear locally in your client.",
    authors: [Devs.Ven],
    settings,

    contextMenus: {
        message: messageContextMenu
    },

    patches: [
        {
            find: ".SEND_FAILED,",
            replacement: {
                match: /a\?\?N\(n,l\)/,
                replace: "a??$self.renderContent(n,N(n,l))"
            }
        }
    ],

    renderContent(message: Message, fallback: React.ReactNode) {
        settings.use(["edits"]);
        const key = message.channel_id + ":" + message.id;
        const edited = settings.plain.edits?.[key];
        return edited === undefined ? fallback : Parser.parse(edited);
    }
});
