/** The i18next namespace of this remote's own words. */
const NAMESPACE = 'color-swatches';

/** Sent when the API ends the session, so the standalone shell starts a new one. */
const SESSION_ENDED = 'kicl:session-ended';

/** Root of every class this remote owns. */
const CLASS_NAME = 'kicl--experiments--color-swatches';

// The tone's level in decibels, and the film's own sound as a share of it.
const TONE_LEVEL = -26;

const FILM_SHARE = 0.2;

export { CLASS_NAME, FILM_SHARE, NAMESPACE, SESSION_ENDED, TONE_LEVEL };
