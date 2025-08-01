import { useRef, useState, useEffect, ChangeEvent, useCallback } from "react";

export function useAutoResizeTextarea(
  initialValue: string = "",
  maxHeight: number = 0
) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(initialValue);

  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const scrollHeight = textarea.scrollHeight;

      let computedMaxHeight = maxHeight;
      if (computedMaxHeight === 0) {
        computedMaxHeight = parseInt(
          window.getComputedStyle(textarea).maxHeight || "0"
        );
      }

      if (scrollHeight > computedMaxHeight && computedMaxHeight > 0) {
        textarea.style.height = `${computedMaxHeight}px`;
        textarea.style.overflowY = "auto";
      } else {
        textarea.style.height = `${scrollHeight}px`;
        textarea.style.overflowY = "hidden";
      }
    }
  }, [maxHeight]);

  useEffect(() => {
    adjustTextareaHeight();
  }, [value, adjustTextareaHeight]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
  };

  return {
    textareaRef,
    value,
    setValue,
    handleChange,
  };
}
