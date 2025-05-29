
// CONSTANTS

const DEBOUNCE_DELAY = 300; // Milliseconds to wait before validating input
const MIN_PASSWORD_LENGTH = 8;
const MIN_AGE = 18;
const MAX_AGE = 130;

// Password validation regex pattern
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

