import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from 'react';
import {
    Calendar,
    Check,
    ChevronDown,
    ChevronLeft,
    ImagePlus,
    Sparkles,
} from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    INCIDENT_TYPES,
    MOCK_EVIDENCE_THUMBNAIL,
} from '../../data/mockStaffData';
import type { IncidentType } from '../../types/asset';
import DrawerSuccessState from '../ui/DrawerSuccessState';

export default function ReportMissingAssetDrawer() {
    const {
        reportMissingOpen,
        reportMissingPreselectedAsset,
        closeReportMissing,
        staffAssets,
        addMissingAssetReport,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [assetName, setAssetName] = useState(
        reportMissingPreselectedAsset || '',
    );
    const [incidentType, setIncidentType] = useState<IncidentType | ''>('');
    const [lastKnownLocation, setLastKnownLocation] = useState('');
    const [lastSeenDate, setLastSeenDate] = useState('');
    const [description, setDescription] = useState('');
    const [evidenceFileName, setEvidenceFileName] = useState('');
    const [evidencePreviewUrl, setEvidencePreviewUrl] = useState('');
    const [declarationConfirmed, setDeclarationConfirmed] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [prevPreselected, setPrevPreselected] = useState(
        reportMissingPreselectedAsset,
    );

    if (reportMissingPreselectedAsset !== prevPreselected) {
        setPrevPreselected(reportMissingPreselectedAsset);
        if (reportMissingPreselectedAsset) {
            setAssetName(reportMissingPreselectedAsset);
        }
    }

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (reportMissingOpen && !dialog.open) {
            dialog.showModal();
        } else if (!reportMissingOpen && dialog.open) {
            dialog.close();
        }
    }, [reportMissingOpen]);

    const resetForm = () => {
        setAssetName('');
        setIncidentType('');
        setLastKnownLocation('');
        setLastSeenDate('');
        setDescription('');
        setEvidenceFileName('');
        setEvidencePreviewUrl('');
        setDeclarationConfirmed(false);
        setSubmitted(false);
    };

    const handleClose = () => {
        resetForm();
        closeReportMissing();
    };

    const handleFillSample = () => {
        setAssetName('Ipad Pro 12”');
        setIncidentType('Suspected theft');
        setLastKnownLocation('MCC Office');
        setLastSeenDate('Nov 30, 2026');
        setDescription(
            'Left it on my desk in the office yesterday, didn’t see it on my desk, asked coworkers and my supervisor but no one has seen it.',
        );
        setDeclarationConfirmed(true);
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
        assetName.trim() !== '' &&
        incidentType !== '' &&
        lastKnownLocation.trim() !== '' &&
        lastSeenDate.trim() !== '' &&
        description.trim() !== '' &&
        declarationConfirmed;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!isFormValid || !incidentType) return;

        addMissingAssetReport({
            assetName,
            incidentType,
            lastKnownLocation: lastKnownLocation.trim(),
            lastSeenDate: lastSeenDate.trim(),
            description: description.trim(),
            evidenceFileName: evidenceFileName || undefined,
        });

        setSubmitted(true);
    };

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="missing-drawer-title"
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
                        aria-label="Close Report a Missing Asset drawer"
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2
                        id="missing-drawer-title"
                        className="fault-drawer__title"
                    >
                        Report a Missing Asset
                    </h2>
                    {!submitted && (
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

                {submitted ? (
                    <DrawerSuccessState
                        title="Report Submitted Successfully!"
                        onClose={handleClose}
                    />
                ) : (
                    <form className="fault-drawer__body" onSubmit={handleSubmit}>
                        <div className="fault-drawer__fields">
                            {/* Asset */}
                            <div
                                className={`fault-field ${
                                    assetName ? 'has-value' : ''
                                }`}
                            >
                                {assetName && (
                                    <label
                                        htmlFor="missing-asset"
                                        className="fault-field__floating-label"
                                    >
                                        Asset
                                    </label>
                                )}
                                <div className="fault-field__select-wrap">
                                    <select
                                        id="missing-asset"
                                        className={`fault-field__control fault-field__select ${
                                            !assetName ? 'is-placeholder' : ''
                                        }`}
                                        value={assetName}
                                        onChange={(e) =>
                                            setAssetName(e.target.value)
                                        }
                                        aria-label="Asset"
                                    >
                                        <option value="" disabled>
                                            Asset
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

                            {/* Incident Type */}
                            <div
                                className={`fault-field ${
                                    incidentType ? 'has-value' : ''
                                }`}
                            >
                                {incidentType && (
                                    <label
                                        htmlFor="missing-incident-type"
                                        className="fault-field__floating-label"
                                    >
                                        Incident Type
                                    </label>
                                )}
                                <div className="fault-field__select-wrap">
                                    <select
                                        id="missing-incident-type"
                                        className={`fault-field__control fault-field__select ${
                                            !incidentType
                                                ? 'is-placeholder'
                                                : ''
                                        }`}
                                        value={incidentType}
                                        onChange={(e) =>
                                            setIncidentType(
                                                e.target.value as IncidentType,
                                            )
                                        }
                                        aria-label="Incident type"
                                    >
                                        <option value="" disabled>
                                            Incident type
                                        </option>
                                        {INCIDENT_TYPES.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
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

                            {/* Last known location */}
                            <div
                                className={`fault-field ${
                                    lastKnownLocation ? 'has-value' : ''
                                }`}
                            >
                                {lastKnownLocation && (
                                    <label
                                        htmlFor="missing-location"
                                        className="fault-field__floating-label"
                                    >
                                        Last known location
                                    </label>
                                )}
                                <input
                                    id="missing-location"
                                    type="text"
                                    className="fault-field__control fault-field__input"
                                    placeholder="Last known location..."
                                    value={lastKnownLocation}
                                    onChange={(e) =>
                                        setLastKnownLocation(e.target.value)
                                    }
                                    aria-label="Last known location"
                                />
                            </div>

                            {/* Last seen date */}
                            <div
                                className={`fault-field ${
                                    lastSeenDate ? 'has-value' : ''
                                }`}
                            >
                                {lastSeenDate && (
                                    <label
                                        htmlFor="missing-date"
                                        className="fault-field__floating-label"
                                    >
                                        Last seen date
                                    </label>
                                )}
                                <div className="fault-field__date-wrap">
                                    <input
                                        id="missing-date"
                                        type="text"
                                        className="fault-field__control fault-field__date-input"
                                        placeholder="Last seen date"
                                        value={lastSeenDate}
                                        onChange={(e) =>
                                            setLastSeenDate(e.target.value)
                                        }
                                        onFocus={() => {
                                            if (!lastSeenDate) {
                                                setLastSeenDate('Nov 30, 2026');
                                            }
                                        }}
                                        aria-label="Last seen date"
                                    />
                                    <button
                                        type="button"
                                        className="fault-field__calendar-btn"
                                        onClick={() => {
                                            if (!lastSeenDate) {
                                                setLastSeenDate('Nov 30, 2026');
                                            }
                                        }}
                                        aria-label="Pick last seen date"
                                    >
                                        <Calendar size={16} strokeWidth={1.75} />
                                    </button>
                                </div>
                            </div>

                            {/* Incident Description */}
                            <div
                                className={`fault-field ${
                                    description ? 'has-value' : ''
                                }`}
                            >
                                {description && (
                                    <label
                                        htmlFor="missing-description"
                                        className="fault-field__floating-label"
                                    >
                                        Incident Description
                                    </label>
                                )}
                                <textarea
                                    id="missing-description"
                                    className="fault-field__control fault-field__textarea"
                                    placeholder="Describe when and how you noticed the asset was missing, and any relevant circumstances..."
                                    rows={5}
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    aria-label="Incident Description"
                                />
                            </div>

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

                            {/* Declaration Box */}
                            <div className="missing-declaration-box">
                                <p className="missing-declaration-box__heading">
                                    DECLARATION
                                </p>
                                <p className="missing-declaration-box__copy">
                                    I confirm that the information provided in
                                    this report is accurate to the best of my
                                    knowledge.
                                </p>
                                <label className="missing-declaration-box__check-label">
                                    <input
                                        type="checkbox"
                                        className="sr-only-file-input"
                                        checked={declarationConfirmed}
                                        onChange={(e) =>
                                            setDeclarationConfirmed(
                                                e.target.checked,
                                            )
                                        }
                                    />
                                    <span
                                        className={`missing-declaration-box__circle ${
                                            declarationConfirmed
                                                ? 'is-checked'
                                                : ''
                                        }`}
                                        aria-hidden="true"
                                    >
                                        {declarationConfirmed && (
                                            <Check
                                                size={10}
                                                strokeWidth={3}
                                                color="#ffffff"
                                            />
                                        )}
                                    </span>
                                    <span>
                                        I confirm the information provided is
                                        accurate.
                                    </span>
                                </label>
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
                                Submit Report
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </dialog>
    );
}
