export interface KpiStatItem {
    id: string;
    label: string;
    value: string;
    sublabel?: string;
}

interface KpiStatGridProps {
    items: KpiStatItem[];
    ariaLabel?: string;
}

export default function KpiStatGrid({
    items,
    ariaLabel = 'Key metrics summary',
}: KpiStatGridProps) {
    return (
        <section className="kpi-stat-grid" aria-label={ariaLabel}>
            {items.map((item) => (
                <article key={item.id} className="kpi-stat-card">
                    <div className="kpi-stat-card__top">
                        <span className="kpi-stat-card__label">
                            {item.label}
                        </span>
                        {item.sublabel && (
                            <span className="kpi-stat-card__sublabel">
                                {item.sublabel}
                            </span>
                        )}
                    </div>
                    <p className="kpi-stat-card__value">{item.value}</p>
                </article>
            ))}
        </section>
    );
}
