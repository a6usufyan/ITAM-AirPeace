import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption<T extends string> {
    value: T;
    label: string;
}

interface DropdownProps<T extends string> {
    prefix: string;
    value: T;
    options: DropdownOption<T>[];
    onChange: (value: T) => void;
    ariaLabel?: string;
}

export default function Dropdown<T extends string>({
    prefix,
    value,
    options,
    onChange,
    ariaLabel,
}: DropdownProps<T>) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const activeOption = options.find((opt) => opt.value === value) || options[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    return (
        <div className="ui-dropdown" ref={containerRef}>
            <button
                type="button"
                className="ui-dropdown__trigger"
                onClick={() => setOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={ariaLabel || `${prefix} ${activeOption.label}`}
            >
                <span className="ui-dropdown__prefix">{prefix}</span>{' '}
                <strong className="ui-dropdown__value">{activeOption.label}</strong>
                <ChevronDown
                    size={14}
                    strokeWidth={2}
                    className={`ui-dropdown__chevron ${open ? 'is-open' : ''}`}
                />
            </button>

            {open && (
                <ul className="ui-dropdown__menu" role="listbox">
                    {options.map((option) => {
                        const isSelected = option.value === value;
                        return (
                            <li key={option.value} role="option" aria-selected={isSelected}>
                                <button
                                    type="button"
                                    className={`ui-dropdown__item ${
                                        isSelected ? 'is-selected' : ''
                                    }`}
                                    onClick={() => {
                                        onChange(option.value);
                                        setOpen(false);
                                    }}
                                >
                                    {option.label}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
