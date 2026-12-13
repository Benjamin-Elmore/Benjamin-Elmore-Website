// Measured numbers for the stat strip on the ARC page (shown after the "Bench validation" bullets).
// Ben: fill this in with MEASURED numbers only, each one traceable to a bench log or a test run.
// Leave the array empty and the strip does not render at all. One entry per number:
//   value:    the number as measured (for example 110)
//   unit:     short unit or suffix shown beside the number (for example "/s"), or "" for none
//   label:    small mono caption under the number (for example "Reads per second")
//   decimals: digits after the decimal point (0 for a whole number)
// Example shape only, do not paste: { value: 110, unit: '/s', label: 'Reads per second', decimals: 0 }
export const arcStats = [
  { value: 110, unit: '/s', label: 'Reads per second', decimals: 0 },
  { value: 3552, unit: '', label: 'Replies received', decimals: 0 },
];
