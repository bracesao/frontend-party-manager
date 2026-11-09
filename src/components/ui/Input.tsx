import React from 'react';

// Estendemos as propriedades nativas de um <input> HTML
export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    id,
    className = '',
    ...props
}) => {
    // Se não passar um ID manual, usa o name ou cria um fallback
    const inputId = id || props.name;

    return (
        <div className="w-full flex flex-col gap-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-sm font-medium text-gray-700"
                >
                    {label}
                </label>
            )}

            <input
                id={inputId}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-gray-900 shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 ${
                    error
                        ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-[#30483E] focus:border-[#487361]'
                } ${className}`}
                {...props}
            />

            {error ? (
                <span className="text-xs text-red-600 font-medium">
                    {error}
                </span>
            ) : helperText ? (
                <span className="text-xs text-gray-500">
                    {helperText}
                </span>
            ) : null}
        </div>
    );
};
