// The Christmas layer shows from 1 December to 6 January inclusive, by the shopper's own clock,
// so it switches itself off after the season and on again next year without a code change.
export const isChristmasSeason = (date: Date): boolean => {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
};
