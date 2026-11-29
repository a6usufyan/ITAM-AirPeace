import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from 'react';
import { ChevronDown, ChevronLeft, ImagePlus, Sparkles } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    MOCK_EVIDENCE_THUMBNAIL,
    REQUEST_REASONS,
} from '../../data/mockStaffData';
import type {
    AssetCategory,
    AssetRequestType,
    StaffAssetRequest,
} from '../../types/asset';
import DrawerSuccessState from '../ui/DrawerSuccessState';

const REQUEST_CATEGORIES: AssetCategory[] = [
    'Desktop',
    'Laptop',
    'Monitor',
    'Tablet',
    'Keyboard',
    'Mouse',
    'Printer',
    'Router',
    'Radio',
];

export default function RequestAssetDrawer() {
    const {
        requestAssetOpen,
        closeRequestAsset,
        staffAssets,
        addStaffAssetRequest,
        openViewAssetRequests,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [requestType, setRequestType] =
        useState<AssetRequestType>('New Asset');

    // New Asset fields
    const [category, setCategory] = useState<AssetCategory | ''>('');
    const [specification, setSpecification] = useState('');
    const [requestReason, setRequestReason] = useState('');
    const [justification, setJustification] = useState('');

    // Replacement fields
    const [assetToReplace, setAssetToReplace] = useState('');
    const [replacementSpecification, setReplacementSpecification] =
        useState('');
    const [reasonForReplacement, setReasonForReplacement] = useState('');

    // Shared evidence & submitted state
    const [evidenceFileName, setEvidenceFileName] = useState('');
    const [evidencePreviewUrl, setEvidencePreviewUrl] = useState('');
    const [submittedRequest, setSubmittedRequest] =
        useState<StaffAssetRequest | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (requestAssetOpen && !dialog.open) {
            dialog.showModal();
        } else if (!requestAssetOpen && dialog.open) {
            dialog.close();
        }
    }, [requestAssetOpen]);

    const resetForm = () => {
        setRequestType('New Asset');
        setCategory('');
        setSpecification('');
        setRequestReason('');
        setJustification('');
        setAssetToReplace('');
        setReplacementSpecification('');
        setReasonForReplacement('');
        setEvidenceFileName('');
        setEvidencePreviewUrl('');
        setSubmittedRequest(null);
    };

    const handleClose = () => {
        resetForm();
        closeRequestAsset();
    };

    const handleFillSample = () => {
        if (requestType === 'New Asset') {
            setCategory('Desktop');
            setSpecification(
                'HP ProOne G11 All-in-one desktop minimum 16gb ram, 512gb memory.',
            );
            setRequestReason('Existing equipment is Inefficient');
            setJustification(
                'The MCC office needs a dedicated all-in-one desktop to run modern flight tracking software with proper redundancy.',
            );
        } else {
            setAssetToReplace('Lenovo ThinkPad E14');
            setReplacementSpecification(
                'Lenovo ThinkPad T14s Gen 5, 16GB RAM, 512GB SSD',
            );
            setReasonForReplacement(
                'Persistent faults at different unpredictable times during flight dispatch shifts.',
            );
        }
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setEvidenceFileName(file.name);
        if (file.type.startsWith('image/')) {
            setEvidencePreviewUrl(URL.createObjectURL(file));
        } else {
            setEvidencePreviewUrl(MOCK_EVIDENCE_THUMBNAIL);
        }
    };

    const isFormValid =
        requestType === 'New Asset'
            ? category !== '' &&
              specification.trim() !== '' &&
              requestReason !== '' &&
              justification.trim() !== ''
            : assetToReplace !== '' &&
              replacementSpecification.trim() !== '' &&
              reasonForReplacement.trim() !== '';

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!isFormValid) return;

        const created = addStaffAssetRequest({
            requestType,
            category: category || undefined,
            specification: specification.trim() || undefined,
            requestReason: requestReason || undefined,
            justification: justification.trim() || undefined,
            assetToReplace: assetToReplace || undefined,
            replacementSpecification:
                replacementSpecification.trim() || undefined,
            reasonForReplacement: reasonForReplacement.trim() || undefined,
            evidenceFileName: evidenceFileName || undefined,
        });

        setSubmittedRequest(created);
    };

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="request-asset-drawer-title"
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
                        aria-label="Close Request an Asset drawer"
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2
                        id="request-asset-drawer-title"
                        className="fault-drawer__title"
                    >
                        Request an Asset
                    </h2>
                    {!submittedRequest && (
                        <button
                            type="button"
                            className="fault-drawer__sample-btn"
                            onClick={handleFillSample}
                            title="Pre-fill with a sample request"
                        >
                            <Sparkles size={13} />
                            <span>Fill Sample</span>
                        </button>
                    )}
                </header>

                {submittedRequest ? (
                    <DrawerSuccessState
                        title="Asset Request Submitted Successfully!"
                        referenceLabel="Request ID"
                        referenceId={submittedRequest.requestId}
                        primaryActionLabel="View Asset Request"
                        onPrimaryAction={() => {
                            const req = submittedRequest;
                            handleClose();
                            openViewAssetRequests(req);
                        }}
                        onClose={handleClose}
                    />
                ) : (
                    <form className="fault-drawer__body" onSubmit={handleSubmit}>
                        <div className="drawer-type-group">
                            <p className="drawer-type-group__label">
                                Request Type
                            </p>
                            <div
                                className="drawer-type-tabs"
                                role="tablist"
                                aria-label="Asset request type"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={requestType === 'New Asset'}
                                    className={`drawer-type-tab ${
                                        requestType === 'New Asset'
                                            ? 'is-active'
                                            : ''
                                    }`}
                                    onClick={() => setRequestType('New Asset')}
                                >
                                    New Asset
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={
                                        requestType === 'Replacement'
                                    }
                                    className={`drawer-type-tab ${
                                        requestType === 'Replacement'
                                            ? 'is-active'
                                            : ''
                                    }`}
                                    onClick={() =>
                                        setRequestType('Replacement')
                                    }
                                >
                                    Replacement
                                </button>
                            </div>
                        </div>

                        <div className="fault-drawer__fields">
                            {requestType === 'New Asset' ? (
                                <>
                                    {/* Asset Category */}
                                    <div
                                        className={`fault-field ${
                                            category ? 'has-value' : ''
                                        }`}
                                    >
                                        {category && (
                                            <label
                                                htmlFor="req-asset-category"
                                                className="fault-field__floating-label"
                                            >
                                                Asset Category
                                            </label>
                                        )}
                                        <div className="fault-field__select-wrap">
                                            <select
                                                id="req-asset-category"
                                                className={`fault-field__control fault-field__select ${
                                                    !category
                                                        ? 'is-placeholder'
                                                        : ''
                                                }`}
                                                value={category}
                                                onChange={(e) =>
                                                    setCategory(
                                                        e.target
                                                            .value as AssetCategory,
                                                    )
                                                }
                                                aria-label="Asset Category"
                                            >
                                                <option value="" disabled>
                                                    Asset Category
                                                </option>
                                                {REQUEST_CATEGORIES.map(
                                                    (cat) => (
                                                        <option
                                                            key={cat}
                                                            value={cat}
                                                        >
                                                            {cat}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                            <ChevronDown
                                                size={15}
                                                className="fault-field__chevron"
                                                aria-hidden="true"
                                            />
                                        </div>
                                    </div>

                                    {/* Asset Specification */}
                                    <div
                                        className={`fault-field ${
                                            specification ? 'has-value' : ''
                                        }`}
                                    >
                                        {specification && (
                                            <label
                                                htmlFor="req-asset-spec"
                                                className="fault-field__floating-label"
                                            >
                                                Asset Specification
                                            </label>
                                        )}
                                        <textarea
                                            id="req-asset-spec"
                                            className="fault-field__control fault-field__textarea fault-field__textarea--sm"
                                            placeholder="Asset Specification..."
                                            rows={3}
                                            value={specification}
                                            onChange={(e) =>
                                                setSpecification(e.target.value)
                                            }
                                            aria-label="Asset Specification"
                                        />
                                    </div>

                                    {/* Request Reason */}
                                    <div
                                        className={`fault-field ${
                                            requestReason ? 'has-value' : ''
                                        }`}
                                    >
                                        {requestReason && (
                                            <label
                                                htmlFor="req-asset-reason"
                                                className="fault-field__floating-label"
                                            >
                                                Request Reason
                                            </label>
                                        )}
                                        <div className="fault-field__select-wrap">
                                            <select
                                                id="req-asset-reason"
                                                className={`fault-field__control fault-field__select ${
                                                    !requestReason
                                                        ? 'is-placeholder'
                                                        : ''
                                                }`}
                                                value={requestReason}
                                                onChange={(e) =>
                                                    setRequestReason(
                                                        e.target.value,
                                                    )
                                                }
                                                aria-label="Request Reason"
                                            >
                                                <option value="" disabled>
                                                    Request Reason
                                                </option>
                                                {REQUEST_REASONS.map((r) => (
                                                    <option key={r} value={r}>
                                                        {r}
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

                                    {/* Justification */}
                                    <div
                                        className={`fault-field ${
                                            justification ? 'has-value' : ''
                                        }`}
                                    >
                                        {justification && (
                                            <label
                                                htmlFor="req-asset-justification"
                                                className="fault-field__floating-label"
                                            >
                                                Justification
                                            </label>
                                        )}
                                        <textarea
                                            id="req-asset-justification"
                                            className="fault-field__control fault-field__textarea"
                                            placeholder="Justification..."
                                            rows={4}
                                            value={justification}
                                            onChange={(e) =>
                                                setJustification(e.target.value)
                                            }
                                            aria-label="Justification"
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Asset to be replaced */}
                                    <div
                                        className={`fault-field ${
                                            assetToReplace ? 'has-value' : ''
                                        }`}
                                    >
                                        {assetToReplace && (
                                            <label
                                                htmlFor="req-replace-asset"
                                                className="fault-field__floating-label"
                                            >
                                                Asset to be replaced
                                            </label>
                                        )}
                                        <div className="fault-field__select-wrap">
                                            <select
                                                id="req-replace-asset"
                                                className={`fault-field__control fault-field__select ${
                                                    !assetToReplace
                                                        ? 'is-placeholder'
                                                        : ''
                                                }`}
                                                value={assetToReplace}
                                                onChange={(e) =>
                                                    setAssetToReplace(
                                                        e.target.value,
                                                    )
                                                }
                                                aria-label="Asset to be replaced"
                                            >
                                                <option value="" disabled>
                                                    Asset to be replaced
                                                </option>
                                                {staffAssets.map((item) => (
                                                    <option
                                                        key={item.id}
                                                        value={item.name}
                                                    >
                                                        {item.name}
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

                                    {/* Replacement Asset Specification */}
                                    <div
                                        className={`fault-field ${
                                            replacementSpecification
                                                ? 'has-value'
                                                : ''
                                        }`}
                                    >
                                        {replacementSpecification && (
                                            <label
                                                htmlFor="req-replace-spec"
                                                className="fault-field__floating-label"
                                            >
                                                Replacement Asset Specification
                                            </label>
                                        )}
                                        <textarea
                                            id="req-replace-spec"
                                            className="fault-field__control fault-field__textarea fault-field__textarea--sm"
                                            placeholder="Replacement Asset Specification..."
                                            rows={3}
                                            value={replacementSpecification}
                                            onChange={(e) =>
                                                setReplacementSpecification(
                                                    e.target.value,
                                                )
                                            }
                                            aria-label="Replacement Asset Specification"
                                        />
                                    </div>

                                    {/* Reason for Replacement */}
                                    <div
                                        className={`fault-field ${
                                            reasonForReplacement
                                                ? 'has-value'
                                                : ''
                                        }`}
                                    >
                                        {reasonForReplacement && (
                                            <label
                                                htmlFor="req-replace-reason"
                                                className="fault-field__floating-label"
                                            >
                                                Reason for Replacement
                                            </label>
                                        )}
                                        <textarea
                                            id="req-replace-reason"
                                            className="fault-field__control fault-field__textarea"
                                            placeholder="Reason for Replacement..."
                                            rows={5}
                                            value={reasonForReplacement}
                                            onChange={(e) =>
                                                setReasonForReplacement(
                                                    e.target.value,
                                                )
                                            }
                                            aria-label="Reason for Replacement"
                                        />
                                    </div>
                                </>
                            )}

                            {/* Supporting Evidence */}
                            <div className="fault-field">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*,.pdf,.doc,.docx"
                                    className="sr-only-file-input"
                                    onChange={handleFileChange}
                                    tabIndex={-1}
                                />
                                {!evidenceFileName ? (
                                    <button
                                        type="button"
                                        className="fault-upload-dropzone fault-upload-dropzone--tall"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                    >
                                        <ImagePlus
                                            size={22}
                                            strokeWidth={1.6}
                                            className="fault-upload-dropzone__icon"
                                        />
                                        <span className="fault-upload-dropzone__title">
                                            Upload an image or document
                                        </span>
                                        <span className="fault-upload-dropzone__hint">
                                            Optional supporting evidence
                                        </span>
                                    </button>
                                ) : (
                                    <div
                                        className="fault-evidence-card"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === 'Enter' ||
                                                e.key === ' '
                                            ) {
                                                fileInputRef.current?.click();
                                            }
                                        }}
                                    >
                                        <img
                                            src={
                                                evidencePreviewUrl ||
                                                MOCK_EVIDENCE_THUMBNAIL
                                            }
                                            alt="Supporting evidence preview"
                                            className="fault-evidence-card__thumb"
                                        />
                                        <div className="fault-evidence-card__info">
                                            <span className="fault-evidence-card__label">
                                                Supporting evidence
                                            </span>
                                            <span className="fault-evidence-card__filename">
                                                {evidenceFileName}
                                            </span>
                                        </div>
                                    </div>
                                )}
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
                                Submit Request
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </dialog>
    );
}
