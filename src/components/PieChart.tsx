'use client';

import React from 'react';

interface PieChartData {
  label: string;
  value: number;
  color: string;
}

interface PieChartProps {
  data: PieChartData[];
  title?: string;
  size?: number;
  showLegend?: boolean;
  showValues?: boolean;
}

export const PieChart: React.FC<PieChartProps> = ({ 
  data, 
  title, 
  size = 300, 
  showLegend = true,
  showValues = true 
}) => {
  // Filter out zero values
  const filteredData = data.filter(item => item.value > 0);
  
  if (filteredData.length === 0) {
    return (
      <div className="pie-chart-container" style={{ textAlign: 'center', padding: '2rem' }}>
        <p style={{ color: '#888' }}>No data to display</p>
      </div>
    );
  }

  const total = filteredData.reduce((sum, item) => sum + item.value, 0);
  
  // Calculate angles for each segment
  let currentAngle = -90; // Start from top
  const segments = filteredData.map(item => {
    const percentage = (item.value / total) * 100;
    const angle = (item.value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;
    
    return {
      ...item,
      percentage,
      startAngle,
      endAngle,
    };
  });

  const radius = size / 2 - 20;
  const centerX = size / 2;
  const centerY = size / 2;

  // Function to calculate point on circle
  const polarToCartesian = (angle: number, r: number) => {
    const radian = (angle * Math.PI) / 180;
    return {
      x: centerX + r * Math.cos(radian),
      y: centerY + r * Math.sin(radian),
    };
  };

  // Create SVG path for pie slice
  const createArc = (startAngle: number, endAngle: number) => {
    const start = polarToCartesian(startAngle, radius);
    const end = polarToCartesian(endAngle, radius);
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

    return `M ${centerX} ${centerY} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`;
  };

  // Calculate label position
  const getLabelPosition = (startAngle: number, endAngle: number) => {
    const midAngle = (startAngle + endAngle) / 2;
    const labelRadius = radius * 0.7;
    return polarToCartesian(midAngle, labelRadius);
  };

  return (
    <div className="pie-chart-container">
      {title && <h3 className="pie-chart-title">{title}</h3>}
      
      <div className="pie-chart-wrapper">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {segments.map((segment, index) => {
            const labelPos = getLabelPosition(segment.startAngle, segment.endAngle);
            return (
              <g key={index}>
                <path
                  d={createArc(segment.startAngle, segment.endAngle)}
                  fill={segment.color}
                  stroke="white"
                  strokeWidth="2"
                  className="pie-segment"
                  style={{
                    cursor: 'pointer',
                    transition: 'opacity 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}
                >
                  <title>{`${segment.label}: ₹${segment.value.toFixed(2)} (${segment.percentage.toFixed(1)}%)`}</title>
                </path>
                {showValues && segment.percentage > 5 && (
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="white"
                    fontSize="12"
                    fontWeight="bold"
                    style={{ pointerEvents: 'none' }}
                  >
                    {segment.percentage.toFixed(0)}%
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {showLegend && (
          <div className="pie-chart-legend">
            {segments.map((segment, index) => (
              <div key={index} className="legend-item">
                <div 
                  className="legend-color" 
                  style={{ backgroundColor: segment.color }}
                />
                <div className="legend-details">
                  <div className="legend-label">{segment.label}</div>
                  <div className="legend-value">
                    ₹ {segment.value.toFixed(2)} ({segment.percentage.toFixed(1)}%)
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Predefined color palettes
export const colorPalettes = {
  default: [
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // yellow
    '#ef4444', // red
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#06b6d4', // cyan
    '#f97316', // orange
  ],
  expenses: [
    '#ef4444', // red
    '#f97316', // orange
    '#f59e0b', // amber
    '#eab308', // yellow
    '#84cc16', // lime
    '#22c55e', // green
    '#14b8a6', // teal
    '#06b6d4', // cyan
  ],
  income: [
    '#10b981', // green
    '#14b8a6', // teal
    '#06b6d4', // cyan
    '#3b82f6', // blue
    '#6366f1', // indigo
    '#8b5cf6', // purple
    '#a855f7', // purple
    '#d946ef', // fuchsia
  ],
  professional: [
    '#1e3a8a', // dark blue
    '#1e40af', // blue
    '#2563eb', // blue
    '#3b82f6', // blue
    '#60a5fa', // light blue
    '#93c5fd', // lighter blue
    '#bfdbfe', // very light blue
    '#dbeafe', // pale blue
  ],
};


