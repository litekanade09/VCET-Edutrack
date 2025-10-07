import * as React from "react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
	({ className = "w-full border rounded p-2", ...props }, ref) => (
		<textarea ref={ref} className={className} {...props} />
	)
);
Textarea.displayName = "Textarea";


