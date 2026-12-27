// The last moment of 15 January 2027 in Nairobi: the New Year greeting comes down by itself after it.
export const NEW_YEAR_BANNER_END = Date.parse("2027-01-16T00:00:00+03:00");

export const isNewYearBannerActive = (now = Date.now()): boolean => now < NEW_YEAR_BANNER_END;
