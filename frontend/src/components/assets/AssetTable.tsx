import type { Asset } from '../../types/asset';
import Avatar from '../ui/Avatar';
import {
    AssetConditionBadge,
    AssetStatusBadge,
} from './AssetStatusBadge';

interface AssetTableProps {
    assets: Asset[];
    startIndex?: number;
    onSelectAsset?: (asset: Asset) => void;
}

export default function AssetTable({
    assets,
    startIndex = 0,
    onSelectAsset,
}: AssetTableProps) {
    if (assets.length === 0) {
        return (
            <div className="assets-empty-state">
                <p>No IT assets match your current search or filter criteria.</p>
            </div>
        );
    }

    return (
        <div
            className="asset-table-wrapper"
            tabIndex={0}
            role="region"
            aria-label="IT Assets inventory table"
        >
            <table className="asset-table">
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
                        <th scope="col" className="col-assigned">
                            Assigned To
                        </th>
                        <th scope="col" className="col-location">
                            Location
                        </th>
                        <th scope="col" className="col-updated">
                            Last Updated
                        </th>
                        <th scope="col" className="col-warranty">
                            Warranty
                        </th>
                        <th scope="col" className="col-condition">
                            Condition
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {assets.map((asset, index) => (
                        <tr
                            key={asset.id}
                            className={onSelectAsset ? 'asset-table__row--clickable' : ''}
                            onClick={
                                onSelectAsset
                                    ? () => onSelectAsset(asset)
                                    : undefined
                            }
                        >
                            <td className="col-index">
                                {startIndex + index + 1}
                            </td>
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
                            <td className="col-assigned">
                                {asset.assignedTo ? (
                                    <div className="assigned-cell">
                                        <Avatar
                                            type={asset.assignedTo.type}
                                            name={asset.assignedTo.name}
                                            initials={asset.assignedTo.initials}
                                            color={asset.assignedTo.avatarColor}
                                            size="sm"
                                        />
                                        <span
                                            className="cell-truncate assigned-cell__name"
                                            title={asset.assignedTo.name}
                                        >
                                            {asset.assignedTo.name}
                                        </span>
                                    </div>
                                ) : (
                                    <span className="assigned-cell--empty" aria-label="Unassigned" />
                                )}
                            </td>
                            <td className="col-location">
                                <span
                                    className="cell-truncate"
                                    title={asset.location}
                                >
                                    {asset.location}
                                </span>
                            </td>
                            <td className="col-updated">{asset.lastUpdated}</td>
                            <td className="col-warranty">{asset.warranty}</td>
                            <td className="col-condition">
                                <AssetConditionBadge
                                    condition={asset.condition}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
