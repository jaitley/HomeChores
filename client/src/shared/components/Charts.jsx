import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

export const SimpleBarChart = ({ labels, data }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="simple-bar-chart"><div className="chart-placeholder">Loading…</div></div>;
  if (!labels || !data || labels.length === 0) return <div className="empty-state"><p>No chart data</p></div>;
  const maxVal = Math.max(...data.flatMap(d => d.data), 1);
  return (
    <div className="simple-bar-chart">
      <div className="chart-bars">
        {labels.map((label, i) => (
          <div key={label} className="bar-group">
            <div className="bar-label">{label}</div>
            <div className="bars">
              {data.map((dataset, dIdx) => (
                <div 
                  key={dIdx} 
                  className="bar" 
                  style={{ 
                    height: `${(dataset.data[i] / maxVal) * 200}px`,
                    backgroundColor: dataset.backgroundColor 
                  }}
                  title={`${dataset.label}: ${dataset.data[i]}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        {data.map((d, i) => (
          <span key={i} className="legend-item" style={{ borderColor: d.backgroundColor }}>
            <span className="legend-color" style={{ backgroundColor: d.backgroundColor }}></span>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
};

SimpleBarChart.propTypes = {
  labels: PropTypes.arrayOf(PropTypes.string).isRequired,
  data: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    data: PropTypes.arrayOf(PropTypes.number).isRequired,
    backgroundColor: PropTypes.string.isRequired
  })).isRequired
};

export const SimpleDoughnutChart = ({ data, labels, colors }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="simple-doughnut-chart"><div className="chart-placeholder">Loading…</div></div>;
  if (!data || data.length === 0) return <div className="empty-state"><p>No chart data</p></div>;
  const total = data.reduce((a, b) => a + b, 0);
  if (total === 0) return <div className="empty-state"><p>No chart data</p></div>;
  return (
    <div className="simple-doughnut-chart">
      <svg viewBox="0 0 200 200" className="doughnut-svg" role="img" aria-label="Doughnut chart">
        <circle cx="100" cy="100" r="80" fill="none" stroke="#e5e7eb" strokeWidth="32" />
        {data.map((val, i) => {
          const percentage = val / total;
          const circumference = 2 * Math.PI * 80;
          const offset = circumference * (1 - percentage);
          let startAngle = -90;
          data.slice(0, i).forEach(v => { startAngle += (v / total) * 360; });
          return (
            <circle
              key={i}
              cx="100" cy="100" r="80"
              fill="none"
              stroke={colors[i]}
              strokeWidth="32"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform={`rotate(${startAngle} 100 100)`}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="doughnut-legend">
        {labels.map((label, i) => (
          <span key={i} className="legend-item" style={{ borderColor: colors[i] }}>
            <span className="legend-color" style={{ backgroundColor: colors[i] }}></span>
            {label}: {data[i]}
          </span>
        ))}
      </div>
    </div>
  );
};

export const SimpleLineChart = ({ labels, datasets }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="simple-line-chart"><div className="chart-placeholder">Loading…</div></div>;
  if (!labels || !datasets || labels.length === 0) return <div className="empty-state"><p>No chart data</p></div>;

  const maxVal = Math.max(...datasets.flatMap(d => d.data), 1);
  const padding = 20;
  const chartHeight = 250;
  const chartWidth = labels.length * 60;

  const points = datasets.map(dataset => {
    return dataset.data.map((val, i) => {
      const x = (i / (labels.length - 1 || 1)) * (chartWidth - padding * 2) + padding;
      const y = chartHeight - padding - (val / maxVal) * (chartHeight - padding * 2);
      return { x, y, val };
    });
  });

  const pathD = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="simple-line-chart">
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="line-chart-svg" role="img" aria-label="Line chart">
        {Array.from({ length: 5 }).map((_, i) => {
          const y = padding + (i / 4) * (chartHeight - padding * 2);
          return (
            <g key={i}>
              <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#e5e7eb" strokeWidth="1" />
              <text x={padding - 4} y={y + 4} textAnchor="end" fontSize="10" fill="#9ca3af">
                {Math.round(maxVal - (i / 4) * maxVal)}
              </text>
            </g>
          );
        })}
        {datasets.map((dataset, dIdx) => (
          <g key={dIdx}>
            <path d={pathD(points[dIdx])} fill="none" stroke={dataset.borderColor || dataset.backgroundColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {points[dIdx].map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="4" fill={dataset.borderColor || dataset.backgroundColor} />
            ))}
          </g>
        ))}
      </svg>
      <div className="chart-legend">
        {datasets.map((d, i) => (
          <span key={i} className="legend-item" style={{ borderColor: d.borderColor || d.backgroundColor }}>
            <span className="legend-color" style={{ backgroundColor: d.borderColor || d.backgroundColor }}></span>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
};

SimpleLineChart.propTypes = {
  labels: PropTypes.arrayOf(PropTypes.string).isRequired,
  datasets: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    data: PropTypes.arrayOf(PropTypes.number).isRequired,
    borderColor: PropTypes.string,
    backgroundColor: PropTypes.string
  })).isRequired
};

SimpleDoughnutChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.number).isRequired,
  labels: PropTypes.arrayOf(PropTypes.string).isRequired,
  colors: PropTypes.arrayOf(PropTypes.string).isRequired
};