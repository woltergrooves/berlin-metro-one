// Berlin Life — friedrichstrasse/plan: outline of the office block between no. 112A and Johannisstraße in city metres (seen from above in 2025, not in the survey): a gate in the front, behind it an eight-sided court.
//   s runs south along the street, d into the block.
const P = (s, d) => [-1384.6 + s * 0.082 + d * 0.9966, -696.3 + s * 0.9966 - d * 0.082];
export const BLOCK = [[0, 0], [22, 0], [22, 13], [14.5, 20.5], [14.5, 29], [22, 36.5], [29, 36.5], [36.5, 29], [36.5, 20.5], [29, 13], [29, 0], [51, 0], [51, 44], [0, 44]].map(p => P(...p));
