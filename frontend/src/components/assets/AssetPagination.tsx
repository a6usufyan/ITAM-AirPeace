import { ChevronLeft, ChevronRight } from 'lucide-react';

interface AssetPaginationProps {
    currentPage: number;
    totalPages: number;
    summaryText: string;
    onPageChange: (page: number) => void;
}

export default function AssetPagination({
    currentPage,
    totalPages,
    summaryText,
    onPageChange,
}: AssetPaginationProps) {
    const canGoPrev = currentPage > 1;
    const canGoNext = currentPage < totalPages;

    return (
        <footer className="asset-pagination" aria-label="Assets pagination">
            <div className="asset-pagination__summary">{summaryText}</div>

            <div className="asset-pagination__controls">
                <button
                    type="button"
                    className="asset-pagination__btn"
                    onClick={() => canGoPrev && onPageChange(currentPage - 1)}
                    disabled={!canGoPrev}
                    aria-label="Previous page"
                >
                    <ChevronLeft size={15} strokeWidth={2} />
                    <span>Previous</span>
                </button>

                <span className="asset-pagination__indicator">
                    <strong>Page {currentPage}</strong> of {totalPages}
                </span>

                <button
                    type="button"
                    className="asset-pagination__btn asset-pagination__btn--next"
                    onClick={() => canGoNext && onPageChange(currentPage + 1)}
                    disabled={!canGoNext}
                    aria-label="Next page"
                >
                    <span>Next</span>
                    <ChevronRight size={15} strokeWidth={2} />
                </button>
            </div>
        </footer>
    );
}
