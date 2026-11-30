import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, Search } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import type { MissingReportStatus } from '../../types/asset';
import Badge, { type BadgeTone } from '../ui/Badge';
import RequestTimeline from '../ui/RequestTimeline';
import SearchInput from '../ui/SearchInput';

type FilterTab = 'All' | MissingReportStatus;

const STATUS_TONE: Record<MissingReportStatus, BadgeTone> = {
    Open: 'red',
    'Under Investigation': 'orange',
    Resolved: 'grey',
};

export default function AdminMissingReportsDrawer() {
    const {
        adminMissingReportsOpen,
        selectedMissingReport,
        missingReports,
        closeAdminMissingReports,
        selectMissingReport,
        updateMissingReportStatus,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterTab, setFilterTab] = useState<FilterTab>('All');
    const [investigationNote, setInvestigationNote] = useState('');

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (adminMissingReportsOpen && !dialog.open) {
            dialog.showModal();
        } else if (!adminMissingReportsOpen && dialog.open) {
            dialog.close();
        }
    }, [adminMissingReportsOpen]);

    useEffect(() => {
        setInvestigationNote('');
    }, [selectedMissingReport?.id]);

    const filteredReports = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return missingReports.filter((rep) => {
            const st = rep.status || 'Open';
            if (filterTab !== 'All' && st !== filterTab) return false;
            if (!q) return true;
            return [
                rep.reportId || `MAR-${rep.id}`,
                rep.assetName,
                rep.incidentType,
                rep.reportedBy || '',
                rep.department || '',
                rep.lastKnownLocation,
                st,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q);
        });
    }, [missingReports, searchQuery, filterTab]);

    const handleClose = () => {
        setSearchQuery('');
        setFilterTab('All');
        setInvestigationNote('');
        closeAdminMissingReports();
    };

    const handleBack = () => {
        if (selectedMissingReport) {
            selectMissingReport(null);
        } else {
            handleClose();
        }
    };

    const currentStatus: MissingReportStatus =
        selectedMissingReport?.status || 'Open';
    const isResolved = currentStatus === 'Resolved';

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="admin-missing-reports-drawer-title"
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
                        onClick={handleBack}
                        aria-label={
                            selectedMissingReport
                                ? 'Back to Missing Asset Reports list'
                                : 'Close Missing Asset Reports drawer'
                        }
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2
                        id="admin-missing-reports-drawer-title"
                        className="fault-drawer__title"
                    >
                        {selectedMissingReport
                            ? `Missing Report #${
                                  selectedMissingReport.reportId ||
                                  `MAR00${selectedMissingReport.id}`
                              }`
                            : 'Missing Asset Reports'}
                    </h2>
                </header>

                {selectedMissingReport ? (
                    <>
                        <div className="fault-drawer__body detail-drawer__body">
                            <div className="request-detail-summary">
                                <div className="request-detail-summary__thumb-wrap">
                                    <div className="request-detail-summary__placeholder">
                                        <AlertCircle
                                            size={24}
                                            strokeWidth={1.6}
                                        />
                                    </div>
                                </div>

                                <div className="request-detail-summary__info">
                                    <h3 className="request-detail-summary__asset-name">
                                        {selectedMissingReport.assetName}
                                    </h3>

                                    <div className="request-detail-summary__badge-row">
                                        <Badge tone="orange">
                                            {selectedMissingReport.incidentType}
                                        </Badge>
                                        <Badge
                                            tone={STATUS_TONE[currentStatus]}
                                        >
                                            {currentStatus}
                                        </Badge>
                                    </div>

                                    <div className="request-detail-summary__inline-row">
                                        <span className="request-detail-summary__label">
                                            Reported By:
                                        </span>
                                        <strong className="request-detail-summary__strong">
                                            {selectedMissingReport.reportedBy ||
                                                'Mubarak Lawan'}{' '}
                                            (
                                            {selectedMissingReport.department ||
                                                'MCC Dept.'}
                                            )
                                        </strong>
                                    </div>

                                    <div className="request-detail-summary__inline-row">
                                        <span className="request-detail-summary__label">
                                            Last Known Location:
                                        </span>
                                        <strong className="request-detail-summary__strong">
                                            {
                                                selectedMissingReport.lastKnownLocation
                                            }
                                        </strong>
                                    </div>

                                    <div className="request-detail-summary__inline-row">
                                        <span className="request-detail-summary__label">
                                            Last Seen Date:
                                        </span>
                                        <strong className="request-detail-summary__strong">
                                            {selectedMissingReport.lastSeenDate}
                                        </strong>
                                    </div>

                                    <div className="request-detail-summary__block">
                                        <span className="request-detail-summary__label">
                                            Incident Description:
                                        </span>
                                        <p className="request-detail-summary__text">
                                            {selectedMissingReport.description}
                                        </p>
                                    </div>

                                    {selectedMissingReport.evidenceFileName && (
                                        <div className="request-detail-summary__inline-row">
                                            <span className="request-detail-summary__label">
                                                Supporting Evidence:
                                            </span>
                                            <strong className="request-detail-summary__strong">
                                                {
                                                    selectedMissingReport.evidenceFileName
                                                }
                                            </strong>
                                        </div>
                                    )}

                                    <div className="request-detail-summary__inline-row">
                                        <span className="request-detail-summary__label">
                                            Date Reported:
                                        </span>
                                        <strong className="request-detail-summary__strong">
                                            {selectedMissingReport.dateReported}
                                        </strong>
                                    </div>

                                    {selectedMissingReport.history &&
                                        selectedMissingReport.history.length >
                                            0 && (
                                            <RequestTimeline
                                                title="Investigation History"
                                                steps={
                                                    selectedMissingReport.history
                                                }
                                            />
                                        )}
                                </div>
                            </div>

                            {!isResolved && (
                                <div className="admin-request-review-box">
                                    <div
                                        className={`fault-field ${
                                            investigationNote ? 'has-value' : ''
                                        }`}
                                    >
                                        {investigationNote && (
                                            <label
                                                htmlFor="missing-report-note"
                                                className="fault-field__floating-label"
                                            >
                                                Investigation Note (optional)
                                            </label>
                                        )}
                                        <input
                                            id="missing-report-note"
                                            type="text"
                                            className="fault-field__control"
                                            value={investigationNote}
                                            onChange={(e) =>
                                                setInvestigationNote(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Investigation Note (optional)"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {!isResolved && (
                            <footer className="staff-asset-detail__footer">
                                {currentStatus !== 'Under Investigation' && (
                                    <button
                                        type="button"
                                        className="ui-btn ui-btn--outline-pill"
                                        onClick={() => {
                                            updateMissingReportStatus(
                                                selectedMissingReport.id,
                                                'Under Investigation',
                                                investigationNote,
                                            );
                                            setInvestigationNote('');
                                        }}
                                    >
                                        <Search size={14} />
                                        <span>Mark Under Investigation</span>
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="fault-drawer__btn fault-drawer__btn--submit is-ready"
                                    onClick={() => {
                                        updateMissingReportStatus(
                                            selectedMissingReport.id,
                                            'Resolved',
                                            investigationNote,
                                        );
                                        setInvestigationNote('');
                                    }}
                                >
                                    <CheckCircle2 size={14} />
                                    <span>Mark Resolved</span>
                                </button>
                            </footer>
                        )}
                    </>
                ) : (
                    <div className="fault-drawer__body asset-requests-list__body">
                        <div className="asset-requests-list__search">
                            <SearchInput
                                value={searchQuery}
                                onChange={setSearchQuery}
                                placeholder="Search Missing Reports..."
                                ariaLabel="Search missing asset reports"
                            />
                        </div>

                        <div
                            className="admin-requests-filter-chips"
                            role="tablist"
                            aria-label="Filter missing asset reports"
                        >
                            {(
                                [
                                    'All',
                                    'Open',
                                    'Under Investigation',
                                    'Resolved',
                                ] as FilterTab[]
                            ).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    role="tab"
                                    aria-selected={filterTab === tab}
                                    className={`admin-requests-filter-chip ${
                                        filterTab === tab ? 'is-active' : ''
                                    }`}
                                    onClick={() => setFilterTab(tab)}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {filteredReports.length === 0 ? (
                            <div className="assets-empty-state">
                                <p>
                                    No missing asset reports match your
                                    criteria.
                                </p>
                            </div>
                        ) : (
                            <div className="asset-requests-grid">
                                {filteredReports.map((rep) => {
                                    const st = rep.status || 'Open';
                                    return (
                                        <button
                                            key={rep.id}
                                            type="button"
                                            className="asset-request-card"
                                            onClick={() =>
                                                selectMissingReport(rep)
                                            }
                                        >
                                            <span className="asset-request-card__id">
                                                #
                                                {rep.reportId ||
                                                    `MAR00${rep.id}`}
                                            </span>
                                            <span className="asset-request-card__name">
                                                {rep.assetName}
                                            </span>
                                            <span className="asset-request-card__requester">
                                                {rep.reportedBy ||
                                                    'Mubarak Lawan'}{' '}
                                                •{' '}
                                                {rep.department || 'MCC Dept.'}
                                            </span>
                                            <div className="asset-request-card__footer">
                                                <div className="asset-request-card__meta-col">
                                                    <span className="asset-request-card__meta-label">
                                                        Status
                                                    </span>
                                                    <Badge
                                                        tone={STATUS_TONE[st]}
                                                    >
                                                        {st}
                                                    </Badge>
                                                </div>
                                                <div className="asset-request-card__meta-col">
                                                    <span className="asset-request-card__meta-label">
                                                        Date Reported
                                                    </span>
                                                    <strong className="asset-request-card__date">
                                                        {rep.dateReported}
                                                    </strong>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </dialog>
    );
}
