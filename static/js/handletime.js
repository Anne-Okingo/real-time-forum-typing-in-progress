export const Dateformatter = (dateStr) => {
  // Handle missing/undefined input
  if (!dateStr) return "Date not available";

  const date = new Date(dateStr);
  
  // Handle invalid dates (e.g., "Invalid Date" or NaN timestamp)
  if (isNaN(date.getTime())) {
    return "Invalid date";
  }

  const now = new Date();
  const diffInMs = now - date;
  const diffInSecs = Math.floor(diffInMs / 1000);
  const diffInMins = Math.floor(diffInSecs / 60);
  const diffInHours = Math.floor(diffInMins / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  const thresholds = [
    { limit: 60, value: diffInSecs, unit: 'second', text: 'just now' },//< 1 min
    { limit: 60, value: diffInMins, unit: 'minute' },// < 1 hour
    { limit: 24, value: diffInHours, unit: 'hour' },// < 1 day
    { limit: 7, value: diffInDays, unit: 'day', text: 'yesterday' },
    { 
      limit: Infinity, 
      formatter: (d) => d.toLocaleDateString('en', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      }) 
    }
  ];

  const match = thresholds.find(t => t.value < t.limit);
  
  if (!match) return "Invalid date"; // Fallback if no threshold matches
  
  if (match.text) return match.text;//"Just now" or "yesterday"
  if (match.formatter) return match.formatter(date); // Full date
  
   // Handle pluralization (e.g., "2 minutes ago")
  return `${match.value} ${match.unit}${match.value === 1 ? '' : 's'} ago`;
};