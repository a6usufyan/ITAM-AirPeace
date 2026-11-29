import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ImagePlus, Sparkles } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    ISSUE_CATEGORIES,
    MOCK_EVIDENCE_THUMBNAIL,
} from '../../data/mockStaffData';
import type { IssueCategory, MaintenanceRequest } from '../../types/asset';
import DrawerSuccessState from '../ui/DrawerSuccessState';

interface ReportFaultDrawerProps {
    onSubmitted?: (requestId: string) => void;
}

export default function ReportFaultDrawer({
    onSubmitted,
}: ReportFaultDrawerProps) {
    const {
        reportFaultOpen,
        reportFaultPreselectedAsset,
        closeReportFault,
        staffAssets,
        addMaintenanceRequest,
        openMaintenanceDetail,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [selectedAsset, setSelectedAsset] = useState(
        reportFaultPreselectedAsset || '',
    );
    const [issueCategory, setIssueCategory] = useState<IssueCategory | ''>('');
    const [description, setDescription] = useState('');
    const [issueDate, setIssueDate] = useState('');
    const [evidenceFileName, setEvidenceFileName] = useState('');
    const [evidencePreviewUrl, setEvidencePreviewUrl] = useState('');
    const [submittedRequest, setSubmittedRequest] =
        useState<MaintenanceRequest | null>(null);
    const [prevPreselectedAsset, setPrevPreselectedAsset] = useState(
        reportFaultPreselectedAsset,
    );

    if (reportFaultPreselectedAsset !== prevPreselectedAsset) {
        setPrevPreselectedAsset(reportFaultPreselectedAsset);
        if (reportFaultPreselectedAsset) {
            setSelectedAsset(reportFaultPreselectedAsset);
        }
    }

    // Sync native modal <dialog> state
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (reportFaultOpen && !dialog.open) {
            dialog.showModal();
        } else if (!reportFaultOpen && dialog.open) {
            dialog.close();
        }
    }, [reportFaultOpen]);

    const resetForm = () => {
        setSelectedAsset('');
        setIssueCategory('');
        setDescription('');
        setIssueDate('');
        setEvidenceFileName('');
        setEvidencePreviewUrl('');
        setSubmittedRequest(null);
    };

    const handleClose = () => {
        resetForm();
        closeReportFault();
    };

    const handleFillSample = () => {
        setSelectedAsset('HP Flex 15');
        setIssueCategory('Hardware Failure');
        setDescription(
            'The display flickers and sometimes switches off during use.',
        );
        setIssueDate('Oct 11, 2026');
        setEvidenceFileName('img20261011_5670rt9cv12346.jpeg');
        setEvidencePreviewUrl(MOCK_EVIDENCE_THUMBNAIL);
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setEvidenceFileName(file.name);
        if (file.type.startsWith('image/')) {
            const url = URL.createObjectURL(file);
            setEvidencePreviewUrl(url);
        } else {
            setEvidencePreviewUrl(MOCK_EVIDENCE_THUMBNAIL);
        }
    };

    const handleSimulateEvidenceUpload = () => {
        if (!evidenceFileName) {
            fileInputRef.current?.click();
        }
    };

    const isFormValid =
        selectedAsset.trim() !== '' &&
        issueCategory !== '' &&
        description.trim() !== '' &&
        issueDate.trim() !== '';

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!isFormValid || !issueCategory) return;

        const created = addMaintenanceRequest({
            affectedAsset: selectedAsset,
            issueCategory,
            description: description.trim(),
            issueDate: issueDate.trim(),
            evidenceFileName: evidenceFileName || undefined,
        });

        setSubmittedRequest(created);
        if (onSubmitted) {
            onSubmitted(created.requestId);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="fault-drawer-title"
            onClose={handleClose}
            onClick={(e) => {
                // Close when clicking directly on the dialog backdrop
                if (e.target === dialogRef.current) {
                    handleClose();
                }
            }}
        >
            <div className="fault-drawer">
                {/* Drawer Header */}
                <header className="fault-drawer__header">
                    <button
                        type="button"
                        className="fault-drawer__back-btn"
                        onClick={handleClose}
                        aria-label="Close Report a Fault drawer"
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2 id="fault-drawer-title" className="fault-drawer__title">
                        Report a Fault
                    </h2>
                    {!submittedRequest && (
                        <button
                            type="button"
                            className="fault-drawer__sample-btn"
                            onClick={handleFillSample}
                            title="Pre-fill with the Figma reference example"
                        >
                            <Sparkles size={13} />
                            <span>Fill Sample</span>
                        </button>
                    )}
                </header>

                {submittedRequest ? (
                    <DrawerSuccessState
                        title="Maintenance Request Submitted Successfully!"
                        referenceLabel="Request ID"
                        referenceId={submittedRequest.requestId}
                        primaryActionLabel="View Maintenance Request"
                        onPrimaryAction={() => {
                            const req = submittedRequest;
                            handleClose();
                            openMaintenanceDetail(req);
                        }}
                        onClose={handleClose}
                    />
                ) : (
                <form className="fault-drawer__body" onSubmit={handleSubmit}>
                    <p className="fault-drawer__subtitle">
                        New Maintenance Request
                    </p>

                    <div className="fault-drawer__fields">
                        {/* 1. Asset Field */}
                        <div
                            className={`fault-field ${
                                selectedAsset ? 'has-value' : ''
                            }`}
                        >
                            {selectedAsset && (
                                <label
                                    htmlFor="fault-asset"
                                    className="fault-field__floating-label"
                                >
                                    Asset
                                </label>
                            )}
                            <div className="fault-field__select-wrap">
                                <select
                                    id="fault-asset"
                                    className={`fault-field__control fault-field__select ${
                                        !selectedAsset ? 'is-placeholder' : ''
                                    }`}
                                    value={selectedAsset}
                                    onChange={(e) =>
                                        setSelectedAsset(e.target.value)
                                    }
                                    aria-label="Asset"
                                >
                                    <option value="" disabled>
                                        Asset
                                    </option>
                                    {staffAssets.map((item) => (
                                        <option key={item.id} value={item.name}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                                {!selectedAsset && (
                                    <ChevronDown
                                        size={15}
                                        className="fault-field__chevron"
                                        aria-hidden="true"
                                    />
                                )}
                            </div>
                        </div>

                        {/* 2. Issue Category Field */}
                        <div
                            className={`fault-field ${
                                issueCategory ? 'has-value' : ''
                            }`}
                        >
                            {issueCategory && (
                                <label
                                    htmlFor="fault-category"
                                    className="fault-field__floating-label"
                                >
                                    Issue Category
                                </label>
                            )}
                            <div className="fault-field__select-wrap">
                                <select
                                    id="fault-category"
                                    className={`fault-field__control fault-field__select ${
                                        !issueCategory ? 'is-placeholder' : ''
                                    }`}
                                    value={issueCategory}
                                    onChange={(e) =>
                                        setIssueCategory(
                                            e.target.value as IssueCategory,
                                        )
                                    }
                                    aria-label="Issue Category"
                                >
                                    <option value="" disabled>
                                        Issue category
                                    </option>
                                    {ISSUE_CATEGORIES.map((cat) => (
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

                        {/* 3. Issue Description Textarea */}
                        <div
                            className={`fault-field ${
                                description ? 'has-value' : ''
                            }`}
                        >
                            {description && (
                                <label
                                    htmlFor="fault-description"
                                    className="fault-field__floating-label"
                                >
                                    Issue Description
                                </label>
                            )}
                            <textarea
                                id="fault-description"
                                className="fault-field__control fault-field__textarea"
                                placeholder="Describe the issue you’re experiencing..."
                                rows={4}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                aria-label="Issue Description"
                            />
                        </div>

                        {/* 4. Issue Date Field */}
                        <div
                            className={`fault-field ${
                                issueDate ? 'has-value' : ''
                            }`}
                        >
                            {issueDate && (
                                <label
                                    htmlFor="fault-date"
                                    className="fault-field__floating-label"
                                >
                                    Issue Date
                                </label>
                            )}
                            <div className="fault-field__date-wrap">
                                <input
                                    id="fault-date"
                                    type="text"
                                    className="fault-field__control fault-field__date-input"
                                    placeholder="When did the problem occur?"
                                    value={issueDate}
                                    onChange={(e) =>
                                        setIssueDate(e.target.value)
                                    }
                                    onFocus={() => {
                                        if (!issueDate) {
                                            setIssueDate('Oct 11, 2026');
                                        }
                                    }}
                                    aria-label="Issue Date"
                                />
                                <button
                                    type="button"
                                    className="fault-field__calendar-btn"
                                    onClick={() => {
                                        if (!issueDate) {
                                            setIssueDate('Oct 11, 2026');
                                        }
                                    }}
                                    aria-label="Pick issue date"
                                >
                                    <Calendar size={16} strokeWidth={1.75} />
                                </button>
                            </div>
                        </div>

                        {/* 5. Supporting Evidence Upload / Preview */}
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
                                    className="fault-upload-dropzone"
                                    onClick={handleSimulateEvidenceUpload}
                                >
                                    <ImagePlus
                                        size={20}
                                        strokeWidth={1.7}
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
                                    title="Click to change file"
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

                    {/* Drawer Footer Actions */}
                    <div className="fault-drawer__actions">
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
                            Submit Maintenace Request
                        </button>
                    </div>
                </form>
                )}
            </div>
        </dialog>
    );
}
