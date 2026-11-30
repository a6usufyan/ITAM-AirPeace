import type { Asset } from '../../types/asset';
import AssetCard from './AssetCard';

interface AssetGridProps {
    assets: Asset[];
    onActionFeedback: (message: string) => void;
    onSelectAsset?: (asset: Asset) => void;
}

export default function AssetGrid({
    assets,
    onActionFeedback,
    onSelectAsset,
}: AssetGridProps) {
    if (assets.length === 0) {
        return (
            <div className="assets-empty-state">
                <p>No IT assets match your current search or filter criteria.</p>
            </div>
        );
    }

    return (
        <div className="asset-grid-container">
            <div className="asset-grid">
                {assets.map((asset) => (
                    <AssetCard
                        key={asset.id}
                        asset={asset}
                        onActionFeedback={onActionFeedback}
                        onSelectAsset={onSelectAsset}
                    />
                ))}
            </div>
        </div>
    );
}
