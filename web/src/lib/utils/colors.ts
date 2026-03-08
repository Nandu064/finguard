export const CHART_COLORS = {
  primary: '#6366f1',    // indigo-500
  success: '#22c55e',    // green-500
  danger: '#ef4444',     // red-500
  warning: '#f59e0b',    // amber-500
  muted: '#6b7280',      // gray-500
  accent: '#a78bfa',     // violet-400
  blue: '#3b82f6',
  teal: '#14b8a6',
}

export const SECTOR_COLORS = [
  '#6366f1', '#22c55e', '#ef4444', '#f59e0b',
  '#3b82f6', '#a78bfa', '#14b8a6', '#f97316',
  '#ec4899', '#84cc16',
]

export const DARK_PLOTLY_LAYOUT = {
  paper_bgcolor: 'transparent',
  plot_bgcolor: 'transparent',
  font: { color: '#e5e7eb', family: 'Inter, sans-serif', size: 12 },
  margin: { t: 30, r: 10, b: 40, l: 60 },
  xaxis: {
    gridcolor: '#374151',
    linecolor: '#374151',
    tickcolor: '#6b7280',
    zerolinecolor: '#374151',
  },
  yaxis: {
    gridcolor: '#374151',
    linecolor: '#374151',
    tickcolor: '#6b7280',
    zerolinecolor: '#374151',
  },
  legend: {
    bgcolor: 'transparent',
    bordercolor: '#374151',
  },
}
