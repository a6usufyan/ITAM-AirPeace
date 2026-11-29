import type { StaffAsset } from '../../types/asset';
import {
    AssetConditionBadge,
    AssetStatusBadge,
} from '../assets/AssetStatusBadge';

interface StaffAssetTableProps {
    assets: StaffAsset[];
    onSelectAsset?: (asset: StaffAsset) => void;
}

export default function StaffAssetTable({
    assets,
    onSelectAsset,
}: StaffAssetTableProps) {
    if (assets.length === 0) {
        return (
            <div className="assets-empty-state">
                <p>No assigned IT assets match your current search or filter criteria.</p>
            </div>
        );
    }

    return (
        <div
            className="asset-table-wrapper"
            tabIndex={0}
            role="region"
            aria-label="My Assets inventory table"
        >
            <table className="asset-table staff-asset-table">
                <thead>
                    <tr>
                        <th scope="col" className="col-index">
                            #
                        </th>
                        <th scope="col" className="col-asset-id">
                            Asset ID
                        </th>
                        <th scope="col" className="col-serial">
                            Serial No.
                        </th>
                        <th scope="col" className="col-name">
                            Asset Name
                        </th>
                        <th scope="col" className="col-category">
                            Category
                        </th>
                        <th scope="col" className="col-status">
                            Status
                        </th>
                        <th scope="col" className="col-assigned-date">
                            Assigned Date
                        </th>
                        <th scope="col" className="col-condition">
                            Condition
                        </th>
                        <th scope="col" className="col-location">
                            Location
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {assets.map((asset, index) => (
                        <tr
                            key={asset.id}
                            className={onSelectAsset ? 'is-clickable-row' : ''}
                            onClick={() => onSelectAsset?.(asset)}
                            tabIndex={onSelectAsset ? 0 : undefined}
                            onKeyDown={(e) => {
                                if (
                                    onSelectAsset &&
                                    (e.key === 'Enter' || e.key === ' ')
                                ) {
                                    e.preventDefault();
                                    onSelectAsset(asset);
                                }
                            }}
                        >
                            <td className="col-index">{index + 1}</td>
                            <td className="col-asset-id">{asset.assetId}</td>
                            <td className="col-serial">{asset.serialNo}</td>
                            <td className="col-name">
                                <span
                                    className="cell-truncate cell-asset-name"
                                    title={asset.name}
                                >
                                    {asset.name}
                                </span>
                            </td>
                            <td className="col-category">{asset.category}</td>
                            <td className="col-status">
                                <AssetStatusBadge status={asset.status} />
                            </td>
                            <td className="col-assigned-date">
                                {asset.assignedDate}
                            </td>
                            <td className="col-condition">
                                <AssetConditionBadge
                                    condition={asset.condition}
                                />
                            </td>
                            <td className="col-location">
                                <span
                                    className="cell-truncate"
                                    title={asset.location}
                                >
                                    {asset.location}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
