import { useEffect, useRef, useState } from 'react';
import { Copy, Eye, MoreHorizontal } from 'lucide-react';
import type { Asset } from '../../types/asset';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import AssetStatusBadge from './AssetStatusBadge';

interface AssetCardProps {
    asset: Asset;
    onActionFeedback: (message: string) => void;
    onSelectAsset?: (asset: Asset) => void;
}

export default function AssetCard({
    asset,
    onActionFeedback,
    onSelectAsset,
}: AssetCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const displayName = asset.gridName || asset.name;
    const displayCategory = asset.gridCategory || asset.category;
    const displayLocation = asset.gridLocation || asset.location;

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setMenuOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
            }
        };

        if (menuOpen) {
            document.addEventListener('mousedown', handleOutsideClick);
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [menuOpen]);

    const handleCopyValue = async (label: string, value: string) => {
        setMenuOpen(false);
        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(value);
            }
        } catch {
            // Ignore clipboard errors in non-HTTPS contexts
        }
        onActionFeedback(`${label} (${value}) copied to clipboard.`);
    };

    return (
        <article
            className={`asset-card ${onSelectAsset ? 'asset-card--clickable' : ''}`}
            onClick={
                onSelectAsset ? () => onSelectAsset(asset) : undefined
            }
        >
            <div className="asset-card__media">
                <div
                    className="asset-card__menu-wrap"
                    ref={menuRef}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        className="asset-card__more-btn"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label={`More actions for ${displayName}`}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                    >
                        <MoreHorizontal size={14} strokeWidth={2} />
                    </button>

                    {menuOpen && (
                        <div className="asset-card__menu" role="menu">
                            <button
                                type="button"
                                className="asset-card__menu-item"
                                role="menuitem"
                                onClick={() => {
                                    setMenuOpen(false);
                                    if (onSelectAsset) {
                                        onSelectAsset(asset);
                                    } else {
                                        onActionFeedback(
                                            `${displayName} (${asset.assetId}) • S/N: ${asset.serialNo} • Condition: ${asset.condition}`,
                                        );
                                    }
                                }}
                            >
                                <Eye size={14} />
                                <span>View Details</span>
                            </button>
                            <button
                                type="button"
                                className="asset-card__menu-item"
                                role="menuitem"
                                onClick={() =>
                                    handleCopyValue('Asset ID', asset.assetId)
                                }
                            >
                                <Copy size={14} />
                                <span>Copy Asset ID</span>
                            </button>
                            <button
                                type="button"
                                className="asset-card__menu-item"
                                role="menuitem"
                                onClick={() =>
                                    handleCopyValue('Serial No.', asset.serialNo)
                                }
                            >
                                <Copy size={14} />
                                <span>Copy Serial No.</span>
                            </button>
                        </div>
                    )}
                </div>

                <div className="asset-card__image-box">
                    <img
                        src={asset.imageUrl}
                        alt={displayName}
                        className="asset-card__image"
                        loading="lazy"
                    />
                </div>

                <div className="asset-card__status">
                    <AssetStatusBadge status={asset.status} />
                </div>
            </div>

            <div className="asset-card__body">
                <h3 className="asset-card__title" title={displayName}>
                    {displayName}
                </h3>
                <p className="asset-card__id" title={`Serial No: ${asset.serialNo}`}>
                    {asset.assetId}
                </p>

                <div className="asset-card__category">
                    <Badge tone="category">{displayCategory}</Badge>
                </div>

                {asset.assignedTo && (
                    <div className="asset-card__assignee">
                        <span className="asset-card__assignee-label">
                            Assigned To
                        </span>
                        <div className="asset-card__assignee-row">
                            <Avatar
                                type={asset.assignedTo.type}
                                name={asset.assignedTo.name}
                                initials={asset.assignedTo.initials}
                                color={asset.assignedTo.avatarColor}
                                size="sm"
                            />
                            <div className="asset-card__assignee-info">
                                <span
                                    className="asset-card__assignee-name"
                                    title={asset.assignedTo.name}
                                >
                                    {asset.assignedTo.name}
                                </span>
                                <span
                                    className="asset-card__assignee-location"
                                    title={displayLocation}
                                >
                                    {displayLocation}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </article>
    );
}
