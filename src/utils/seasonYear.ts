/**
 * The tournament season starts in December, so from December onward
 * the "current" season is the following calendar year.
 */
export const getCurrentSeasonYear = (date: Date = new Date()): number =>
	date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
