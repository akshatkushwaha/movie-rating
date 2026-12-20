const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatShortDate(rawDate) {
  if (!rawDate) return "";
  const year = rawDate.slice(0, 4);
  const monthIndex = parseInt(rawDate.slice(5, 7), 10) - 1;
  if (year && SHORT_MONTHS[monthIndex]) {
    return `${SHORT_MONTHS[monthIndex]} ${year}`;
  }
  return year || "";
}

export function formatRating(voteAverage) {
  if (typeof voteAverage !== "number" || voteAverage <= 0) return null;
  return voteAverage.toFixed(1);
}

export function getRatingToneClass(voteAverage) {
  if (voteAverage >= 7.5) return "text-success";
  if (voteAverage >= 5.5) return "text-warning";
  return "text-error";
}

export function formatRuntime(minutes) {
  if (!minutes || minutes <= 0) return "";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
