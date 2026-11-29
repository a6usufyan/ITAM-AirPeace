import type { StaffAsset } from '../../types/asset';
import StaffAssetCard from './StaffAssetCard';

interface StaffAssetGridProps {
    assets: StaffAsset[];
    onSelectAsset: (asset: StaffAsset) => void;
    onReportFault: (assetName: string) => void;
    onReportMissing: (assetName: string) => void;
    onActionFeedback: (message: string) => void;
}

export default function StaffAssetGrid({
    assets,
    onSelectAsset,
    onReportFault,
    onReportMissing,
    onActionFeedback,
}: StaffAssetGridProps) {
    if (assets.length === 0) {
        return (
            <div className="assets-empty-state">
                <p>
                    No assigned IT assets match your current search or filter
                    criteria.
                </p>
            </div>
        );
    }

    return (
        <div className="asset-grid-container">
            <div className="asset-grid">
                {assets.map((asset) => (
                    <StaffAssetCard
                        key={asset.id}
                        asset={asset}
                        onSelectAsset={onSelectAsset}
                        onReportFault={onReportFault}
                        onReportMissing={onReportMissing}
                        onActionFeedback={onActionFeedback}
                    />
                ))}
            </div>
        </div>
    );
}
