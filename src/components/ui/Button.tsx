import React from 'react';

// Definimos as opções de estilo permitidas
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'danger'
  | 'registration';
export type ButtonSize = 'sm' | 'md' | 'lg';

// Estendemos as propriedades nativas de um botão HTML (<button>)
export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    children,
    disabled,
    className = '',
    ...props
}) => {
    // Estilos base partilhados por todos os botões
    const baseStyles =
        'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

    // Mapeamento de variantes visuais
    const variants: Record<ButtonVariant, string> = {
        primary:
            'bg-[#30483E] text-white hover:bg-[#1d2d27] focus:ring-[#2B4038]',

        registration:
            'bg-[#ba5a3a] text-white hover:bg-[#9f4c31] focus:ring-[#ba5a3a]',

        secondary:
            'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500',

        outline:
            'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-blue-500',

        danger:
            'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
};

    // Mapeamento de tamanhos
    const sizes: Record<ButtonSize, string> = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
    };

    return (
        <button
            disabled={disabled || isLoading}
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
            {...props}
        >
            {isLoading ? (
                <>
                    <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                        ></circle>

                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                    </svg>

                    A carregar...
                </>
            ) : (
                children
            )}
        </button>
    );
};
