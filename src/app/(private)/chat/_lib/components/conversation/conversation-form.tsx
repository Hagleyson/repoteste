import { IoMdArrowRoundUp } from "react-icons/io";
import React, { useEffect, useTransition } from "react";
import { useAutoResizeTextarea } from "@/app/(private)/chat/_lib/hooks/useAutoResizeTextarea";
import { useSearchParams } from "next/navigation";

interface ConversationFormProps {
	onSubmit: (formData: FormData) => Promise<void>;
	placeholder: string;
	errors?: string[];
	disabled?: boolean;
}

export default function ConversationForm({
	errors,
	placeholder,
	onSubmit,
	disabled = false,
}: ConversationFormProps) {
	const [pending, startTransition] = useTransition();

	const hasError = errors && errors.length > 0;
	const searchParams = useSearchParams();
	const agentId = searchParams.get("agent");

	const { value, setValue, textareaRef, handleChange } =
		useAutoResizeTextarea();

	const sendMessage = () => {
		if (disabled || pending) return;

		startTransition(async () => {
			const formData = new FormData();
			formData.append("message", value);

			if (agentId) {
				formData.append("agent", agentId);
			}

			setValue("");
			await onSubmit?.(formData);
		});
	};

	const submitForm = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		sendMessage();
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === "Enter" && !e.shiftKey && !pending && !disabled) {
			e.preventDefault();
			sendMessage();
		}
	};

	// Focar no textarea quando o componente for montado
	useEffect(() => {
		textareaRef.current?.focus();
	}, [textareaRef]);

	return (
		<form
			onSubmit={submitForm}
			className="flex gap-1 sm:gap-4 w-full items-center"
		>
			<textarea
				ref={textareaRef}
				name="message"
				value={value}
				className={`textarea textarea-bordered max-h-80 flex-1 w-full text-base resize-none ${hasError && "textarea-error"} ${(pending || disabled) && "textarea-disabled"} bg-purple-900`}
				readOnly={pending || disabled}
				placeholder={placeholder}
				onKeyDown={handleKeyDown}
				onChange={handleChange}
			/>
			<button
				data-theme="light"
				type="submit"
				disabled={pending || disabled}
				className={`btn btn-circle ${(pending || disabled) && "btn-disabled"}`}
			>
				{pending ? (
					<span className="loading loading-spinner text-cBlue"></span>
				) : (
					<IoMdArrowRoundUp className="size-7" />
				)}
			</button>
		</form>
	);
}

