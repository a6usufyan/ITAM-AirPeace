import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
    ChevronLeft,
    Download,
    FileSpreadsheet,
    Upload,
    X,
} from 'lucide-react';
import {
    useStaffWorkspace,
    type NewAssetPayload,
} from '../../contexts/StaffWorkspaceContext';
import type {
    AssetCategory,
    AssetCondition,
    AssetStatus,
    WarrantyState,
} from '../../types/asset';
import { AssetConditionBadge, AssetStatusBadge } from './AssetStatusBadge';
import DrawerSuccessState from '../ui/DrawerSuccessState';

const VALID_CATEGORIES = new Set<AssetCategory>([
    'Laptop',
    'Tablet',
    'Monitor',
    'Router',
    'Keyboard',
    'Desktop',
    'Printer',
    'Projector',
    'Switch',
    'UPS',
    'Scanner',
    'Mouse',
    'Radio',
]);

const VALID_STATUSES = new Set<AssetStatus>([
    'In Use',
    'Unassigned',
    'Maintenance',
    'In Transit',
    'EOL',
]);

const VALID_CONDITIONS = new Set<AssetCondition>([
    'Excellent',
    'Good',
    'Bad',
    'Damaged',
]);

const VALID_WARRANTIES = new Set<WarrantyState>(['Active', 'Expiring', 'Expired']);

const CSV_TEMPLATE = [
    'Asset Name,Serial No.,Category,Status,Condition,Location,Warranty',
    'HP ProBook 450 G10,SN-HP450-8821,Laptop,Unassigned,Excellent,"IT Store, HQ",Active',
    'Dell UltraSharp 27",SN-DL27-4490,Monitor,Unassigned,Good,"IT Store, HQ",Active',
].join('\n');

function parseCsvLine(line: string): string[] {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
            inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
            cells.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    cells.push(current.trim());
    return cells;
}

export default function ImportAssetsDrawer() {
    const { importAssetsOpen, closeImportAssets, importAssets } =
        useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [fileName, setFileName] = useState('');
    const [fileSize, setFileSize] = useState('');
    const [parsedRows, setParsedRows] = useState<NewAssetPayload[]>([]);
    const [skippedCount, setSkippedCount] = useState(0);
    const [importedCount, setImportedCount] = useState<number | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (importAssetsOpen && !dialog.open) {
            dialog.showModal();
        } else if (!importAssetsOpen && dialog.open) {
            dialog.close();
        }
    }, [importAssetsOpen]);

    const resetState = () => {
        setFileName('');
        setFileSize('');
        setParsedRows([]);
        setSkippedCount(0);
        setImportedCount(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleClose = () => {
        resetState();
        closeImportAssets();
    };

    const handleDownloadTemplate = () => {
        const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'itam-assets-template.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setFileName(file.name);
        setFileSize(`${Math.max(1, Math.round(file.size / 1024))} KB`);

        const reader = new FileReader();
        reader.onload = () => {
            const text = typeof reader.result === 'string' ? reader.result : '';
            const lines = text
                .split(/\r?\n/)
                .map((l) => l.trim())
                .filter(Boolean);

            const dataLines = lines.slice(1);
            const valid: NewAssetPayload[] = [];
            let skipped = 0;

            dataLines.forEach((line) => {
                const [
                    name = '',
                    serialNo = '',
                    rawCat = 'Laptop',
                    rawStatus = 'Unassigned',
                    rawCond = 'Excellent',
                    location = 'IT Store, HQ',
                    rawWarranty = 'Active',
                ] = parseCsvLine(line);

                if (!name || !serialNo) {
                    skipped += 1;
                    return;
                }

                const category = VALID_CATEGORIES.has(rawCat as AssetCategory)
                    ? (rawCat as AssetCategory)
                    : 'Laptop';
                const status = VALID_STATUSES.has(rawStatus as AssetStatus)
                    ? (rawStatus as AssetStatus)
                    : 'Unassigned';
                const condition = VALID_CONDITIONS.has(rawCond as AssetCondition)
                    ? (rawCond as AssetCondition)
                    : 'Excellent';
                const warranty = VALID_WARRANTIES.has(rawWarranty as WarrantyState)
                    ? (rawWarranty as WarrantyState)
                    : 'Active';

                valid.push({
                    name,
                    serialNo,
                    category,
                    status,
                    condition,
                    location: location || 'IT Store, HQ',
                    warranty,
                });
            });

            setParsedRows(valid);
            setSkippedCount(skipped);
        };
        reader.readAsText(file);
    };

    const handleImport = () => {
        if (parsedRows.length === 0) return;
        const created = importAssets(parsedRows);
        setImportedCount(created.length);
    };

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="import-assets-drawer-title"
            onClose={handleClose}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    handleClose();
                }
            }}
        >
            <div className="fault-drawer">
                <header className="fault-drawer__header">
                    <button
                        type="button"
                        className="fault-drawer__back-btn"
                        onClick={handleClose}
                        aria-label="Close Import Assets drawer"
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2 id="import-assets-drawer-title" className="fault-drawer__title">
                        Import Assets
                    </h2>
                </header>

                {importedCount !== null ? (
                    <DrawerSuccessState
                        title="Assets Imported Successfully!"
                        referenceLabel="Records Added"
                        referenceId={`${importedCount} ${importedCount === 1 ? 'Asset' : 'Assets'}`}
                        onClose={handleClose}
                    />
                ) : (
                    <div className="fault-drawer__body">
                        <div className="import-guidance-box">
                            <p className="import-guidance-box__text">
                                Upload a CSV file with columns: Asset Name, Serial No.,
                                Category, Status, Condition, Location, Warranty.
                            </p>
                            <button
                                type="button"
                                className="import-guidance-box__link"
                                onClick={handleDownloadTemplate}
                            >
                                <Download size={14} />
                                <span>Download CSV Template</span>
                            </button>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv,text/csv"
                            className="sr-only"
                            onChange={handleFileSelect}
                        />

                        {fileName ? (
                            <div className="fault-evidence-card">
                                <div className="import-file-icon">
                                    <FileSpreadsheet size={20} strokeWidth={1.7} />
                                </div>
                                <div className="fault-evidence-card__meta">
                                    <span className="fault-evidence-card__name">
                                        {fileName}
                                    </span>
                                    <span className="fault-evidence-card__label">
                                        {fileSize}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="fault-evidence-card__remove"
                                    onClick={resetState}
                                    aria-label="Remove CSV file"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                className="fault-upload-dropzone"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload
                                    size={22}
                                    strokeWidth={1.6}
                                    className="fault-upload-dropzone__icon"
                                />
                                <span className="fault-upload-dropzone__title">
                                    Upload CSV file
                                </span>
                                <span className="fault-upload-dropzone__sub">
                                    Supported format: .csv
                                </span>
                            </button>
                        )}

                        {fileName && (
                            <div className="import-preview-section">
                                <div className="import-preview-summary">
                                    <span className="import-preview-summary__valid">
                                        {parsedRows.length} valid{' '}
                                        {parsedRows.length === 1 ? 'record' : 'records'}{' '}
                                        ready to import
                                    </span>
                                    {skippedCount > 0 && (
                                        <span className="import-preview-summary__skipped">
                                            {skippedCount} rows skipped
                                        </span>
                                    )}
                                </div>

                                {parsedRows.length > 0 && (
                                    <div className="import-preview-table-wrap">
                                        <table className="import-preview-table">
                                            <thead>
                                                <tr>
                                                    <th>Asset Name</th>
                                                    <th>Serial No.</th>
                                                    <th>Category</th>
                                                    <th>Status</th>
                                                    <th>Condition</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {parsedRows.slice(0, 6).map((row, i) => (
                                                    <tr key={`${row.serialNo}-${i}`}>
                                                        <td>{row.name}</td>
                                                        <td>{row.serialNo}</td>
                                                        <td>{row.category}</td>
                                                        <td>
                                                            <AssetStatusBadge
                                                                status={row.status}
                                                            />
                                                        </td>
                                                        <td>
                                                            <AssetConditionBadge
                                                                condition={row.condition}
                                                            />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="fault-drawer__actions fault-drawer__actions--compact">
                            <button
                                type="button"
                                className="fault-drawer__btn fault-drawer__btn--discard"
                                onClick={handleClose}
                            >
                                Discard
                            </button>
                            <button
                                type="button"
                                className={`fault-drawer__btn fault-drawer__btn--submit ${
                                    parsedRows.length > 0 ? 'is-ready' : ''
                                }`}
                                disabled={parsedRows.length === 0}
                                onClick={handleImport}
                            >
                                Import Assets
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </dialog>
    );
}
