"use client";

import React, { createContext, useContext, useState } from "react";

interface ConversationDeleteDialogData {
	conversationTitle: string;
	conversationId: string;
}

interface ConversationEditNameDialogData {
	conversationId: string;
	currentName: string;
}

type DialogData = ConversationDeleteDialogData | ConversationEditNameDialogData;

interface DialogContextValue {
	openModal: (data: DialogData) => void;
	closeModal: () => void;
	deleteConversationDialogContent: Readonly<ConversationDeleteDialogData | null>;
	editNameDialogContent: Readonly<ConversationEditNameDialogData | null>;
}

const DialogContext = createContext<DialogContextValue | undefined>(undefined);

export const DialogContextProvider = ({
	children,
}: {
	children: React.ReactNode;
}) => {
	const [
		deleteConversationDialogContent,
		setDeleteConversationDialogContent,
	] = useState<ConversationDeleteDialogData | null>(null);
	const [editNameDialogContent, setEditNameDialogContent] =
		useState<ConversationEditNameDialogData | null>(null);

	const openModal = (data: DialogData) => {
		if ("conversationTitle" in data) {
			setDeleteConversationDialogContent(data);
			setEditNameDialogContent(null);
		} else {
			setEditNameDialogContent(data);
			setDeleteConversationDialogContent(null);
		}
	};

	const closeModal = () => {
		setDeleteConversationDialogContent(null);
		setEditNameDialogContent(null);
	};

	return (
		<DialogContext.Provider
			value={{
				openModal,
				closeModal,
				deleteConversationDialogContent,
				editNameDialogContent,
			}}
		>
			{children}
		</DialogContext.Provider>
	);
};

export const useDialogContext = () => {
	const context = useContext(DialogContext);
	if (!context) {
		throw new Error(
			"useDialogContext must be used within a DialogContextProvider"
		);
	}
	return context;
};

