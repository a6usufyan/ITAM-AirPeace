import { Search, X } from 'lucide-react';

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    ariaLabel?: string;
}

export default function SearchInput({
    value,
    onChange,
    placeholder = 'Search IT assets...',
    ariaLabel = 'Search IT assets',
}: SearchInputProps) {
    return (
        <div className="ui-search">
            <Search
                size={16}
                strokeWidth={1.75}
                className="ui-search__icon"
                aria-hidden="true"
            />
            <input
                type="search"
                className="ui-search__input"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={ariaLabel}
            />
            {value && (
                <button
                    type="button"
                    className="ui-search__clear"
                    onClick={() => onChange('')}
                    aria-label="Clear search"
                >
                    <X size={14} />
                </button>
            )}
        </div>
    );
}
