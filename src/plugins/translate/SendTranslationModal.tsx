import { RenderModalProps } from "@vencord/discord-types";
import { DraftStore, DraftType, Modal, openModal, TextArea, useState } from "@webpack/common";
import { findByPropsLazy } from "@webpack";
import { sendMessage } from "@utils/discord";

const DraftManager = findByPropsLazy("clearDraft", "saveDraft");

function TranslationPreviewModal({ channelId, originalText, initialText, options, approvedMessages, modalProps }: {
    channelId: string;
    originalText: string;
    initialText: string;
    options: any;
    approvedMessages: Set<string>;
    modalProps: RenderModalProps;
}) {
    const [text, setText] = useState(initialText);

    return (
        <Modal
            {...modalProps}
            title="Review translated message"
            actions={[
                {
                    text: "Cancel",
                    variant: "secondary",
                    onClick: modalProps.onClose
                },
                {
                    text: "Send",
                    variant: "primary",
                    disabled: !text.trim(),
                    onClick: async () => {
                        const key = channelId + ":" + text;
                        approvedMessages.add(key);
                        try {
                            await sendMessage(channelId, { content: text }, true, options);
                            if (DraftStore.getDraft(channelId, DraftType.ChannelMessage) === originalText)
                                DraftManager.clearDraft(channelId, DraftType.ChannelMessage);
                        } finally {
                            approvedMessages.delete(key);
                            modalProps.onClose();
                        }
                    }
                }
            ]}
        >
            <TextArea value={text} onChange={setText} autosize />
        </Modal>
    );
}

export function openTranslationPreview(channelId: string, originalText: string, text: string, options: any, approvedMessages: Set<string>) {
    openModal(modalProps => (
        <TranslationPreviewModal
            channelId={channelId}
            originalText={originalText}
            initialText={text}
            options={options}
            approvedMessages={approvedMessages}
            modalProps={modalProps}
        />
    ));
}
