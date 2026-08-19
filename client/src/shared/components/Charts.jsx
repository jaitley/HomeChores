import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

export const SimpleBarChart = ({ labels, data }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="simple-bar-chart"><div className="chart-placeholder">Loading...</div></div>;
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
  if (!mounted) return <div className="simple-doughnut-chart"><div className="chart-placeholder">Loading...</div></div>;
  if (!data || data.length === 0) return <div className="empty-state"><p>No chart data</p></div>;
  const total = data.reduce((a, b) => a + b, 0);
  if (total === 0) return <div className="empty-state"><p>No chart data</p></div>;
  return (
    <div className="simple-doughnut-chart">
      <svg viewBox="0 0 200 200" className="doughnut-svg">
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

SimpleDoughnutChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.number).isRequired,
  labels: PropTypes.arrayOf(PropTypes.string).isRequired,
  colors: PropTypes.arrayOf(PropTypes.string).isRequired
};