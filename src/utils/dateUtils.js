import { birthdayConfig } from "../config/birthdayConfig";

/**
 * Computes a gentle countdown / celebration label for Gurman's birthday (5 December)
 * without inventing or displaying any birth year.
 */
export function getBirthdayCountdownInfo(now = new Date()) {
  const month = birthdayConfig.dates?.birthdayMonth || 12;
  const day = birthdayConfig.dates?.birthdayDay || 5;
  const label = birthdayConfig.dates?.birthdayLabel || "5 December";

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let target = new Date(now.getFullYear(), month - 1, day);

  if (target < today) {
    target = new Date(now.getFullYear() + 1, month - 1, day);
  }

  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) {
    return {
      dateLabel: label,
      statusText: `Today is ${label} — Happy Birthday! ✨`,
      isBirthdayToday: true,
    };
  }

  if (diffDays === 1) {
    return {
      dateLabel: label,
      statusText: `1 day until ${label} ✨`,
      isBirthdayToday: false,
    };
  }

  return {
    dateLabel: label,
    statusText: `${diffDays} days until ${label} ✨`,
    isBirthdayToday: false,
  };
}
