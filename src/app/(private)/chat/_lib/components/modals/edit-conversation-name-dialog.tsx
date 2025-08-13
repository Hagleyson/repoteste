"use client";

import React, { useState, useEffect } from "react";
import { updateConversationName } from "../../actions/update-conversation-name";
import { useDialogContext } from "../../contexts/dialog-context";

export default function EditConversationNameDialog() {
	const { editNameDialogContent, closeModal } = useDialogContext();

	const isOpen = !!editNameDialogContent;
	const conversationId = editNameDialogContent?.conversationId || "";
	const currentName = editNameDialogContent?.currentName || "";

	const onClose = () => closeModal();
	const onSuccess = () => {
		// A revalidação é feita automaticamente pela action
		closeModal();
	};

	// Sincronizar o estado local quando o modal abrir
	useEffect(() => {
		if (editNameDialogContent) {
			setNewName(editNameDialogContent.currentName);
			setError(null);
		}
	}, [editNameDialogContent]);

	const [newName, setNewName] = useState(currentName);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (newName.trim() === currentName.trim()) {
			onClose();
			return;
		}

		setIsLoading(true);
		setError(null);

		try {
			const result = await updateConversationName(
				conversationId,
				newName.trim()
			);

			if (result.success) {
				onSuccess();
				onClose();
			} else {
				setError(result.error || "Erro ao atualizar nome da conversa");
			}
		} catch {
			setError("Erro inesperado ao atualizar nome da conversa");
		} finally {
			setIsLoading(false);
		}
	};

	const handleCancel = () => {
		setNewName(currentName);
		setError(null);
		onClose();
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
			<div className="modal-box bg-purple-900/80">
				<h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
					Editar Nome da Conversa
				</h2>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<label
							htmlFor="conversationName"
							className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
						>
							Nome da Conversa
						</label>
						<input
							type="text"
							id="conversationName"
							value={newName}
							onChange={(e) => setNewName(e.target.value)}
							className="w-full bg-purple-900 px-3 py-2 border border-gray-300 text-white  rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							placeholder="Digite o novo nome"
							maxLength={100}
							disabled={isLoading}
						/>
						<p className="text-xs text-gray-500 mt-1">
							{newName.length}/100 caracteres
						</p>
					</div>

					{error && (
						<div className="text-red-600 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
							{error}
						</div>
					)}

					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={handleCancel}
							disabled={isLoading}
							className=" btn btn-ghost"
						>
							Cancelar
						</button>
						<button
							type="submit"
							disabled={isLoading || newName.trim().length === 0}
							className="btn btn-error"
						>
							{isLoading ? "Salvando..." : "Salvar"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}

