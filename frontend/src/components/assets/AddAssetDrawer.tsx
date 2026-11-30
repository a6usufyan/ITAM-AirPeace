import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ImagePlus, X } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import type {
    Asset,
    AssetCategory,
    AssetCondition,
    AssetStatus,
    WarrantyState,
} from '../../types/asset';
import DrawerSuccessState from '../ui/DrawerSuccessState';

const ASSET_CATEGORIES: AssetCategory[] = [
    'Desktop',
    'Keyboard',
    'Laptop',
    'Monitor',
    'Mouse',
    'Printer',
    'Projector',
    'Radio',
    'Router',
    'Scanner',
    'Switch',
    'Tablet',
    'UPS',
];

const ASSET_STATUSES: AssetStatus[] = [
    'Unassigned',
    'In Use',
    'Maintenance',
    'In Transit',
    'EOL',
];

const ASSET_CONDITIONS: AssetCondition[] = ['Excellent', 'Good', 'Bad', 'Damaged'];

const WARRANTY_STATES: WarrantyState[] = ['Active', 'Expiring', 'Expired'];

export default function AddAssetDrawer() {
    const {
        departments,
        addAssetOpen,
        editingAsset,
        closeAddAsset,
        addAsset,
        updateAsset,
        openAdminAssetDetail,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [name, setName] = useState('');
    const [serialNo, setSerialNo] = useState('');
    const [category, setCategory] = useState<AssetCategory | ''>('');
    const [status, setStatus] = useState<AssetStatus>('Unassigned');
    const [condition, setCondition] = useState<AssetCondition>('Excellent');
    const [department, setDepartment] = useState('');
    const [location, setLocation] = useState('');
    const [warranty, setWarranty] = useState<WarrantyState>('Active');
    const [warrantyExpiry, setWarrantyExpiry] = useState('');
    const [imageFileName, setImageFileName] = useState('');
    const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
    const [createdAsset, setCreatedAsset] = useState<Asset | null>(null);

    const isEditMode = editingAsset !== null;

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (addAssetOpen && !dialog.open) {
            dialog.showModal();
        } else if (!addAssetOpen && dialog.open) {
            dialog.close();
        }
    }, [addAssetOpen]);

    useEffect(() => {
        if (!addAssetOpen) return;
        if (editingAsset) {
            setName(editingAsset.name);
            setSerialNo(editingAsset.serialNo);
            setCategory(editingAsset.category);
            setStatus(editingAsset.status);
            setCondition(editingAsset.condition);
            setDepartment(editingAsset.department || '');
            setLocation(editingAsset.location);
            setWarranty(editingAsset.warranty);
            setWarrantyExpiry(editingAsset.warrantyExpiry || '');
            setImageFileName('');
            setImageDataUrl(undefined);
            setCreatedAsset(null);
        } else {
            setName('');
            setSerialNo('');
            setCategory('');
            setStatus('Unassigned');
            setCondition('Excellent');
            setDepartment('');
            setLocation('');
            setWarranty('Active');
            setWarrantyExpiry('');
            setImageFileName('');
            setImageDataUrl(undefined);
            setCreatedAsset(null);
        }
    }, [addAssetOpen, editingAsset]);

    const handleClose = () => {
        setCreatedAsset(null);
        closeAddAsset();
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setImageFileName(file.name);
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setImageDataUrl(reader.result);
            }
        };
        reader.readAsDataURL(file);
    };

    const isFormValid =
        name.trim() !== '' &&
        serialNo.trim() !== '' &&
        category !== '' &&
        location.trim() !== '';

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!isFormValid || !category) return;

        const formattedExpiry = warrantyExpiry
            ? new Date(`${warrantyExpiry}T00:00:00`).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
              })
            : undefined;

        const payload = {
            name,
            serialNo,
            category,
            status,
            condition,
            department: department || undefined,
            location,
            warranty,
            warrantyExpiry: formattedExpiry,
            imageUrl: imageDataUrl,
        };

        if (isEditMode && editingAsset) {
            const updated = updateAsset(editingAsset.id, payload);
            closeAddAsset();
            if (updated) {
                openAdminAssetDetail(updated);
            }
        } else {
            const created = addAsset(payload);
            setCreatedAsset(created);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="add-asset-drawer-title"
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
                        aria-label={`Close ${isEditMode ? 'Edit Asset' : 'Add Asset'} drawer`}
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2 id="add-asset-drawer-title" className="fault-drawer__title">
                        {isEditMode ? 'Edit Asset' : 'Add Asset'}
                    </h2>
                </header>

                {createdAsset ? (
                    <DrawerSuccessState
                        title="Asset Added Successfully!"
                        referenceLabel="Asset ID"
                        referenceId={createdAsset.assetId}
                        primaryActionLabel="View Asset"
                        onPrimaryAction={() => {
                            const target = createdAsset;
                            handleClose();
                            openAdminAssetDetail(target);
                        }}
                        onClose={handleClose}
                    />
                ) : (
                    <form className="fault-drawer__body" onSubmit={handleSubmit}>
                        <div className="fault-drawer__fields">
                            {/* Optional Asset Photo */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={handleFileChange}
                            />
                            {imageFileName ? (
                                <div className="fault-evidence-card">
                                    {imageDataUrl && (
                                        <img
                                            src={imageDataUrl}
                                            alt={imageFileName}
                                            className="fault-evidence-card__thumb"
                                        />
                                    )}
                                    <div className="fault-evidence-card__meta">
                                        <span className="fault-evidence-card__label">
                                            Asset photo
                                        </span>
                                        <span className="fault-evidence-card__name">
                                            {imageFileName}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="fault-evidence-card__remove"
                                        onClick={() => {
                                            setImageFileName('');
                                            setImageDataUrl(undefined);
                                        }}
                                        aria-label="Remove uploaded photo"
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
                                    <ImagePlus
                                        size={22}
                                        strokeWidth={1.6}
                                        className="fault-upload-dropzone__icon"
                                    />
                                    <span className="fault-upload-dropzone__title">
                                        Upload an asset photo
                                    </span>
                                    <span className="fault-upload-dropzone__sub">
                                        Optional product image
                                    </span>
                                </button>
                            )}

                            {/* Asset Name */}
                            <div className={`fault-field ${name ? 'has-value' : ''}`}>
                                {name && (
                                    <label
                                        htmlFor="add-asset-name"
                                        className="fault-field__floating-label"
                                    >
                                        Asset Name
                                    </label>
                                )}
                                <input
                                    id="add-asset-name"
                                    type="text"
                                    className="fault-field__control"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Asset Name"
                                    required
                                />
                            </div>

                            {/* Serial Number & Category */}
                            <div className="drawer-two-col-grid">
                                <div className={`fault-field ${serialNo ? 'has-value' : ''}`}>
                                    {serialNo && (
                                        <label
                                            htmlFor="add-asset-serial"
                                            className="fault-field__floating-label"
                                        >
                                            Serial Number
                                        </label>
                                    )}
                                    <input
                                        id="add-asset-serial"
                                        type="text"
                                        className="fault-field__control"
                                        value={serialNo}
                                        onChange={(e) => setSerialNo(e.target.value)}
                                        placeholder="Serial Number"
                                        required
                                    />
                                </div>

                                <div className={`fault-field ${category ? 'has-value' : ''}`}>
                                    {category && (
                                        <label
                                            htmlFor="add-asset-category"
                                            className="fault-field__floating-label"
                                        >
                                            Asset Category
                                        </label>
                                    )}
                                    <div className="fault-field__select-wrap">
                                        <select
                                            id="add-asset-category"
                                            className={`fault-field__control fault-field__select ${
                                                !category ? 'is-placeholder' : ''
                                            }`}
                                            value={category}
                                            onChange={(e) =>
                                                setCategory(e.target.value as AssetCategory)
                                            }
                                            required
                                        >
                                            <option value="" disabled>
                                                Asset Category
                                            </option>
                                            {ASSET_CATEGORIES.map((cat) => (
                                                <option key={cat} value={cat}>
                                                    {cat}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            size={15}
                                            className="fault-field__chevron"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Status & Condition */}
                            <div className="drawer-two-col-grid">
                                <div className="fault-field has-value">
                                    <label
                                        htmlFor="add-asset-status"
                                        className="fault-field__floating-label"
                                    >
                                        Status
                                    </label>
                                    <div className="fault-field__select-wrap">
                                        <select
                                            id="add-asset-status"
                                            className="fault-field__control fault-field__select"
                                            value={status}
                                            onChange={(e) =>
                                                setStatus(e.target.value as AssetStatus)
                                            }
                                        >
                                            {ASSET_STATUSES.map((st) => (
                                                <option key={st} value={st}>
                                                    {st}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            size={15}
                                            className="fault-field__chevron"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>

                                <div className="fault-field has-value">
                                    <label
                                        htmlFor="add-asset-condition"
                                        className="fault-field__floating-label"
                                    >
                                        Condition
                                    </label>
                                    <div className="fault-field__select-wrap">
                                        <select
                                            id="add-asset-condition"
                                            className="fault-field__control fault-field__select"
                                            value={condition}
                                            onChange={(e) =>
                                                setCondition(
                                                    e.target.value as AssetCondition,
                                                )
                                            }
                                        >
                                            {ASSET_CONDITIONS.map((cond) => (
                                                <option key={cond} value={cond}>
                                                    {cond}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            size={15}
                                            className="fault-field__chevron"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Department & Location */}
                            <div className="drawer-two-col-grid">
                                <div className={`fault-field ${department ? 'has-value' : ''}`}>
                                    {department && (
                                        <label
                                            htmlFor="add-asset-dept"
                                            className="fault-field__floating-label"
                                        >
                                            Department
                                        </label>
                                    )}
                                    <div className="fault-field__select-wrap">
                                        <select
                                            id="add-asset-dept"
                                            className={`fault-field__control fault-field__select ${
                                                !department ? 'is-placeholder' : ''
                                            }`}
                                            value={department}
                                            onChange={(e) => setDepartment(e.target.value)}
                                        >
                                            <option value="">Department</option>
                                            {departments.map((dept) => (
                                                <option key={dept.id} value={dept.name}>
                                                    {dept.name}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            size={15}
                                            className="fault-field__chevron"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>

                                <div className={`fault-field ${location ? 'has-value' : ''}`}>
                                    {location && (
                                        <label
                                            htmlFor="add-asset-location"
                                            className="fault-field__floating-label"
                                        >
                                            Location
                                        </label>
                                    )}
                                    <input
                                        id="add-asset-location"
                                        type="text"
                                        className="fault-field__control"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        placeholder="Location"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Warranty Status & Expiry */}
                            <div className="drawer-two-col-grid">
                                <div className="fault-field has-value">
                                    <label
                                        htmlFor="add-asset-warranty"
                                        className="fault-field__floating-label"
                                    >
                                        Warranty Status
                                    </label>
                                    <div className="fault-field__select-wrap">
                                        <select
                                            id="add-asset-warranty"
                                            className="fault-field__control fault-field__select"
                                            value={warranty}
                                            onChange={(e) =>
                                                setWarranty(
                                                    e.target.value as WarrantyState,
                                                )
                                            }
                                        >
                                            {WARRANTY_STATES.map((w) => (
                                                <option key={w} value={w}>
                                                    {w}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            size={15}
                                            className="fault-field__chevron"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>

                                <div
                                    className={`fault-field ${
                                        warrantyExpiry ? 'has-value' : ''
                                    }`}
                                >
                                    {warrantyExpiry && (
                                        <label
                                            htmlFor="add-asset-warranty-expiry"
                                            className="fault-field__floating-label"
                                        >
                                            Warranty Expiry
                                        </label>
                                    )}
                                    <div className="fault-field__date-wrap">
                                        <input
                                            id="add-asset-warranty-expiry"
                                            type="date"
                                            className={`fault-field__control fault-field__date ${
                                                !warrantyExpiry ? 'is-placeholder' : ''
                                            }`}
                                            value={warrantyExpiry}
                                            onChange={(e) =>
                                                setWarrantyExpiry(e.target.value)
                                            }
                                            aria-label="Warranty Expiry Date"
                                        />
                                        <Calendar
                                            size={15}
                                            className="fault-field__date-icon"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="fault-drawer__actions fault-drawer__actions--compact">
                            <button
                                type="button"
                                className="fault-drawer__btn fault-drawer__btn--discard"
                                onClick={handleClose}
                            >
                                Discard
                            </button>
                            <button
                                type="submit"
                                className={`fault-drawer__btn fault-drawer__btn--submit ${
                                    isFormValid ? 'is-ready' : ''
                                }`}
                                disabled={!isFormValid}
                            >
                                {isEditMode ? 'Save Changes' : 'Add Asset'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </dialog>
    );
}
