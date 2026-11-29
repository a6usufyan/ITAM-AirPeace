import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'outline-pill' | 'icon-circle' | 'ghost' | 'primary';
    icon?: ReactNode;
    children?: ReactNode;
}

export default function Button({
    variant = 'outline-pill',
    icon,
    children,
    className = '',
    type = 'button',
    ...rest
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`ui-btn ui-btn--${variant} ${className}`.trim()}
            {...rest}
        >
            {icon && <span className="ui-btn__icon">{icon}</span>}
            {children && <span className="ui-btn__label">{children}</span>}
        </button>
    );
}
