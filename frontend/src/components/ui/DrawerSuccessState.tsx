interface DrawerSuccessStateProps {
    title: string;
    referenceLabel?: string;
    referenceId?: string;
    primaryActionLabel?: string;
    onPrimaryAction?: () => void;
    onClose: () => void;
}

function ScallopedVerifiedIcon() {
    return (
        <svg
            width="42"
            height="42"
            viewBox="0 0 42 42"
            fill="none"
            className="drawer-success__badge-svg"
            aria-hidden="true"
        >
            <path
                d="M21 2.2C22.9 2.2 24.4 3.8 26.2 4.4C28 5 30.1 4.2 31.6 5.3C33.1 6.4 33.4 8.6 34.5 10.1C35.6 11.6 37.8 11.9 38.9 13.4C40 14.9 39.2 17 39.8 18.8C40.4 20.6 42 22.1 42 24C42 25.9 40.4 27.4 39.8 29.2C39.2 31 40 33.1 38.9 34.6C37.8 36.1 35.6 36.4 34.5 37.9C33.4 39.4 33.1 41.6 31.6 42.7C30.1 43.8 28 43 26.2 43.6C24.4 44.2 22.9 45.8 21 45.8C19.1 45.8 17.6 44.2 15.8 43.6C14 43 11.9 43.8 10.4 42.7C8.9 41.6 8.6 39.4 7.5 37.9C6.4 36.4 4.2 36.1 3.1 34.6C2 33.1 2.8 31 2.2 29.2C1.6 27.4 0 25.9 0 24C0 22.1 1.6 20.6 2.2 18.8C2.8 17 2 14.9 3.1 13.4C4.2 11.9 6.4 11.6 7.5 10.1C8.6 8.6 8.9 6.4 10.4 5.3C11.9 4.2 14 5 15.8 4.4C17.6 3.8 19.1 2.2 21 2.2Z"
                transform="translate(0 -3) scale(1 0.96)"
                fill="#76A9FA"
            />
            <path
                d="M16.2 21.3L19.4 24.5L26.2 17.7"
                stroke="#0F62FE"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function DrawerSuccessState({
    title,
    referenceLabel,
    referenceId,
    primaryActionLabel,
    onPrimaryAction,
    onClose,
}: DrawerSuccessStateProps) {
    return (
        <div className="drawer-success" role="status" aria-live="polite">
            <div className="drawer-success__icon">
                <ScallopedVerifiedIcon />
            </div>

            <h3 className="drawer-success__title">{title}</h3>

            {referenceLabel && referenceId && (
                <p className="drawer-success__ref">
                    <span>{referenceLabel}: </span>
                    <strong>{referenceId}</strong>
                </p>
            )}

            <div className="drawer-success__actions">
                {primaryActionLabel && onPrimaryAction && (
                    <button
                        type="button"
                        className="drawer-success__btn"
                        onClick={onPrimaryAction}
                    >
                        {primaryActionLabel}
                    </button>
                )}

                <button
                    type="button"
                    className="drawer-success__btn drawer-success__btn--close"
                    onClick={onClose}
                >
                    Close
                </button>
            </div>
        </div>
    );
}
