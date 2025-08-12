"use client";

import React, {
	useState,
	startTransition,
	useActionState,
	useEffect,
} from "react";
import { useDialogContext } from "../../contexts/dialog-context";
import deleteConversation from "@/app/(private)/chat/_lib/actions/delete-conversation";
import { usePathname } from "next/navigation";

interface DeleteConversationDialogContent {
	conversationId: string;
	conversationTitle: string;
}

function ModalContent({
	conversationId,
	conversationTitle,
}: DeleteConversationDialogContent) {
	const pathname = usePathname();
	const { closeModal } = useDialogContext();
	const deleteConversationAction = deleteConversation.bind(
		null,
		pathname,
		conversationId
	);
	const [, action, pending] = useActionState(deleteConversationAction, null);

	const [shouldCloseOnActionComplete, setShouldCloseOnActionComplete] =
		useState(false);

	useEffect(() => {
		if (!pending && shouldCloseOnActionComplete) {
			closeModal();
		}
	}, [pending, shouldCloseOnActionComplete, closeModal]);

	const handleDelete = () => {
		setShouldCloseOnActionComplete(true);
		startTransition(() => {
			action();
		});
	};

	return (
		<div className="modal-box bg-purple-900/80">
			<h3 className="font-bold text-lg text-white">Confirmar</h3>
			<p className="py-4 text-white">
				Você tem certeza que deseja remover a conversa:{" "}
				<strong>{conversationTitle}</strong>?
			</p>
			<div className="modal-action">
				<button
					className={`btn btn-ghost ${pending && "textarea-disabled"}`}
					onClick={closeModal}
					disabled={pending}
				>
					Fechar
				</button>

				<button
					className={`btn btn-error ${pending && "textarea-disabled"}`}
					onClick={handleDelete}
					disabled={pending}
				>
					{pending && (
						<span className="loading loading-spinner"></span>
					)}
					Remover
				</button>
			</div>
		</div>
	);
}

export default function DeleteConversationDialog() {
	const { deleteConversationDialogContent } = useDialogContext();

	useEffect(() => {
		if (!deleteConversationDialogContent) return;

		const dialog = document.getElementById(
			"delete_conversation_modal"
		) as HTMLDialogElement | null;

		if (dialog) {
			dialog?.showModal();
		}
	}, [deleteConversationDialogContent]);

	if (!deleteConversationDialogContent) return null;

	const { conversationTitle, conversationId } =
		deleteConversationDialogContent;

	return (
		<dialog id="delete_conversation_modal" className="modal">
			{deleteConversationDialogContent && (
				<ModalContent
					conversationTitle={conversationTitle}
					conversationId={conversationId}
				/>
			)}
		</dialog>
	);
}

