import type { RequestTimelineStep } from '../../types/asset';

interface RequestTimelineProps {
    steps: RequestTimelineStep[];
    title?: string;
}

export default function RequestTimeline({
    steps,
    title = 'Request History',
}: RequestTimelineProps) {
    return (
        <section className="request-timeline" aria-label={title}>
            <h3 className="request-timeline__heading">{title}</h3>
            <ol className="request-timeline__list">
                {steps.map((step, idx) => {
                    const dotVariant = step.dotColor || (idx === 0 ? 'blue' : 'hollow');
                    return (
                        <li
                            key={step.id}
                            className={`request-timeline__item ${
                                step.active || idx === 0 ? 'is-active' : ''
                            }`}
                        >
                            <span
                                className={`request-timeline__dot request-timeline__dot--${dotVariant}`}
                                aria-hidden="true"
                            />
                            <div className="request-timeline__content">
                                <p className="request-timeline__title">
                                    {step.title}
                                </p>
                                <p className="request-timeline__meta">
                                    {step.actor}, {step.roleLabel} &bull; {step.date}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
