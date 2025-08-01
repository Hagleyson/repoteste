"use client";

import React, { createContext, useContext, useState } from "react";

interface ConversationDeleteDialogData {
	conversationTitle: string;
	conversationId: string;
}

interface DialogContextValue {
	openModal: (data: ConversationDeleteDialogData) => void;
	closeModal: () => void;
	deleteConversationDialogContent: Readonly<ConversationDeleteDialogData | null>;
}

const DialogContext = createContext<DialogContextValue | undefined>(undefined);

export const DialogContextProvider = ({ children }: { children: React.ReactNode }) => {
	const [deleteConversationDialogContent, setDeleteConversationDialogContent] = useState<ConversationDeleteDialogData| null>(null);

	const openModal = (data: ConversationDeleteDialogData) => {
		setDeleteConversationDialogContent(data);
	};

	const closeModal = () => {
		setDeleteConversationDialogContent(null);
	};

	return (
		<DialogContext.Provider value={{ openModal, closeModal, deleteConversationDialogContent }}>
			{children}
		</DialogContext.Provider>
	);
};

export const useDialogContext = () => {
	const context = useContext(DialogContext);
	if (!context) {
		throw new Error("useDialogContext must be used within a DialogContextProvider");
	}
	return context;
};
