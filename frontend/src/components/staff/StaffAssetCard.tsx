import { useEffect, useRef, useState } from 'react';
import {
    AlertCircle,
    AlertTriangle,
    Copy,
    Eye,
    MoreHorizontal,
} from 'lucide-react';
import type { StaffAsset } from '../../types/asset';
import {
    AssetConditionBadge,
    AssetStatusBadge,
} from '../assets/AssetStatusBadge';
import Badge from '../ui/Badge';

interface StaffAssetCardProps {
    asset: StaffAsset;
    onSelectAsset: (asset: StaffAsset) => void;
    onReportFault: (assetName: string) => void;
    onReportMissing: (assetName: string) => void;
    onActionFeedback: (message: string) => void;
}

export default function StaffAssetCard({
    asset,
    onSelectAsset,
    onReportFault,
    onReportMissing,
    onActionFeedback,
}: StaffAssetCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const displayAssetId = asset.gridAssetId || asset.assetId;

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
        <article className="asset-card staff-asset-card">
            <div className="asset-card__media">
                <div className="asset-card__menu-wrap" ref={menuRef}>
                    <button
                        type="button"
                        className="asset-card__more-btn"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label={`More actions for ${asset.name}`}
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
                                    onReportFault(asset.name);
                                }}
                            >
                                <AlertTriangle size={14} />
                                <span>Report Fault</span>
                            </button>
                            <button
                                type="button"
                                className="asset-card__menu-item"
                                role="menuitem"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onSelectAsset(asset);
                                }}
                            >
                                <Eye size={14} />
                                <span>Asset Details</span>
                            </button>
                            <button
                                type="button"
                                className="asset-card__menu-item"
                                role="menuitem"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onReportMissing(asset.name);
                                }}
                            >
                                <AlertCircle size={14} />
                                <span>Report Missing</span>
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

                <div
                    className="asset-card__image-box is-clickable"
                    onClick={() => onSelectAsset(asset)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectAsset(asset);
                        }
                    }}
                    aria-label={`View details for ${asset.name}`}
                >
                    <img
                        src={asset.imageUrl}
                        alt={asset.name}
                        className="asset-card__image"
                        loading="lazy"
                    />
                </div>

                <div className="asset-card__status">
                    <AssetStatusBadge status={asset.status} />
                </div>
            </div>

            <div className="asset-card__body">
                <h3 className="asset-card__title" title={asset.name}>
                    {asset.name}
                </h3>
                <p
                    className="asset-card__id"
                    title={`Serial No: ${asset.serialNo}`}
                >
                    {displayAssetId}
                </p>

                <div className="asset-card__category">
                    <Badge tone="category">{asset.category}</Badge>
                </div>

                <div className="staff-asset-card__meta">
                    <span className="staff-asset-card__date-label">
                        Assigned Date
                    </span>
                    <span className="staff-asset-card__date-value">
                        {asset.assignedDate}
                    </span>
                </div>

                <div className="staff-asset-card__condition">
                    <span className="staff-asset-card__condition-label">
                        Condition
                    </span>
                    <AssetConditionBadge condition={asset.condition} />
                </div>
            </div>
        </article>
    );
}
