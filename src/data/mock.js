export const STATUSES = ['Open', 'Under review', 'In progress', 'Resolved'];
export const ISSUE_TYPES = ['Pipeline leakage', 'Water shortage', 'Low water pressure', 'Street flooding', 'Damaged water line', 'Contaminated water concern'];

export const locations = {
  'Gulshan-e-Iqbal, Block 7': [24.923, 67.09],
  'North Nazimabad, Block H': [24.944, 67.04],
  'DHA Phase 5': [24.81, 67.06],
  'Korangi No. 5': [24.83, 67.13],
  'Saddar, Preedy Street': [24.856, 67.022],
  'Orangi Town': [24.95, 66.99],
  'Malir': [24.9, 67.19],
};

export const incidents = [
  { id: 'PA-2048', type: 'Pipeline leakage', area: 'Gulshan-e-Iqbal, Block 7', status: 'In progress', priority: 'High', time: '12 min ago', reports: 8, pos: [24.923, 67.09], description: 'Water leaking from an underground pipeline near the main road.' },
  { id: 'PA-2047', type: 'Low water pressure', area: 'North Nazimabad, Block H', status: 'Under review', priority: 'Medium', time: '28 min ago', reports: 5, pos: [24.944, 67.04], description: 'Residents are reporting unusually low water pressure.' },
  { id: 'PA-2046', type: 'Water shortage', area: 'Korangi No. 5', status: 'Open', priority: 'High', time: '46 min ago', reports: 12, pos: [24.83, 67.13], description: 'No water supply reported by nearby households.' },
  { id: 'PA-2045', type: 'Street flooding', area: 'Saddar, Preedy Street', status: 'Resolved', priority: 'Low', time: '1 hr ago', reports: 6, pos: [24.856, 67.022], description: 'Standing water after a damaged valve was repaired.' },
  { id: 'PA-2044', type: 'Pipeline damage', area: 'DHA Phase 5', status: 'Open', priority: 'Medium', time: '2 hrs ago', reports: 3, pos: [24.81, 67.06], description: 'Possible damage near a construction site.' },
  { id: 'PA-2043', type: 'Pipeline leakage', area: 'Gulshan-e-Iqbal, Block 13', status: 'Resolved', priority: 'Low', time: '3 hrs ago', reports: 4, pos: [24.915, 67.112], description: 'A joint leak was repaired and supply restored.' },
  { id: 'PA-2042', type: 'Water shortage', area: 'Malir', status: 'Open', priority: 'High', time: '4 hrs ago', reports: 9, pos: [24.89, 67.18], description: 'Households report no supply since the morning.' },
];

export const areas = [
  { name: 'Gulshan-e-Iqbal', score: 72, status: 'Moderate', supply: 72, reports: 18, confidence: 89, resolution: 76, verified: 18, response: 6.4, change: 4, trend: [66, 67, 69, 68, 70, 71, 72] },
  { name: 'North Nazimabad', score: 54, status: 'At risk', supply: 54, reports: 26, confidence: 74, resolution: 61, verified: 12, response: 9.1, change: -3, trend: [58, 57, 59, 55, 56, 55, 54] },
  { name: 'DHA', score: 88, status: 'Stable', supply: 88, reports: 7, confidence: 82, resolution: 91, verified: 9, response: 3.8, change: 2, trend: [85, 86, 86, 87, 86, 88, 88] },
  { name: 'Korangi', score: 43, status: 'Critical', supply: 43, reports: 34, confidence: 81, resolution: 52, verified: 21, response: 12.6, change: -6, trend: [50, 49, 47, 48, 45, 44, 43] },
  { name: 'Saddar', score: 79, status: 'Stable', supply: 79, reports: 11, confidence: 77, resolution: 84, verified: 8, response: 5.2, change: 1, trend: [77, 76, 78, 78, 79, 78, 79] },
];

export const trendData = [
  { day: 'Mon', reports: 18, resolved: 12 }, { day: 'Tue', reports: 24, resolved: 17 }, { day: 'Wed', reports: 16, resolved: 13 },
  { day: 'Thu', reports: 31, resolved: 21 }, { day: 'Fri', reports: 26, resolved: 20 }, { day: 'Sat', reports: 19, resolved: 16 }, { day: 'Sun', reports: 22, resolved: 19 },
];

// Illustrative stress values (0-100) per area across five slices of the selected period.
export const radarPeriods = {
  'Next 7 days': { slices: ['Day 1', 'Day 2', 'Day 3–4', 'Day 5–6', 'Day 7'], confidence: 76, rows: { 'North Karachi': [58, 64, 71, 76, 74], 'North Nazimabad': [48, 55, 62, 66, 63], 'Gulshan-e-Iqbal': [30, 34, 41, 45, 38], 'Korangi': [68, 72, 79, 82, 77], 'DHA': [14, 18, 20, 24, 19], 'Saddar': [22, 25, 31, 28, 24] } },
  'Next 14 days': { slices: ['Days 1–3', 'Days 4–6', 'Days 7–9', 'Days 10–12', 'Days 13–14'], confidence: 64, rows: { 'North Karachi': [62, 74, 72, 68, 61], 'North Nazimabad': [52, 63, 69, 58, 50], 'Gulshan-e-Iqbal': [33, 42, 53, 47, 36], 'Korangi': [71, 81, 84, 73, 69], 'DHA': [17, 22, 28, 23, 18], 'Saddar': [24, 30, 36, 32, 27] } },
  'Next 30 days': { slices: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Days 29–30'], confidence: 48, rows: { 'North Karachi': [67, 70, 75, 79, 72], 'North Nazimabad': [55, 61, 68, 71, 66], 'Gulshan-e-Iqbal': [37, 46, 55, 61, 52], 'Korangi': [74, 80, 86, 83, 78], 'DHA': [19, 26, 33, 37, 29], 'Saddar': [27, 33, 40, 44, 35] } },
};
