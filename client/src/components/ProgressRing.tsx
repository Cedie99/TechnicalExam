interface Props {
  completed: number;
  total: number;
}

export function ProgressRing({ completed, total }: Props) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? completed / total : 0;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="progress-ring" aria-label={`${completed} of ${total} tasks completed`}>
      <div className="progress-ring__text">
        <div className="progress-ring__fraction">
          <span className="progress-ring__num">{completed}</span>
          <span className="progress-ring__sep">/</span>
          <span className="progress-ring__den">{total}</span>
        </div>
        <span className="progress-ring__label">completed</span>
      </div>
      <svg className="progress-ring__svg" viewBox="0 0 52 52" width="52" height="52" aria-hidden>
        <circle cx="26" cy="26" r={radius} fill="none" stroke="#d5d0c9" strokeWidth="3" />
        {total > 0 && (
          <circle
            cx="26" cy="26" r={radius}
            fill="none"
            stroke="#c26447"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 26 26)"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        )}
      </svg>
    </div>
  );
}
