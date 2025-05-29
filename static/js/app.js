
// CONSTANTS

const DEBOUNCE_DELAY = 300; // Milliseconds to wait before validating input
const MIN_PASSWORD_LENGTH = 8;
const MIN_AGE = 18;
const MAX_AGE = 130;

// Password validation regex pattern
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

 /* VALIDATION STATE MANAGEMENT
  Manage validation states for signup form fields*/
 
  class ValidationState {
    constructor() {
      this.isUsernameValid = false;
      this.isEmailValid = false;
      this.isFirstNameValid = false;
      this.isSecondNameValid = false;
      this.isPasswordValid = false;
      this.isrightAge = false;
    }
  
    /**
     * Checks if all validations are passing
     * @returns {boolean} True if all fields are valid
     */
    areAllValid() {
      return (
        this.isUsernameValid &&
        this.isEmailValid &&
        this.isrightAge &&
        this.isFirstNameValid &&
        this.isSecondNameValid &&
        this.isPasswordValid
      );
    }
  }

   /**
  * Debounce function to limit API calls and validation frequency
  * @param {Function} func - Function to debounce
  * @param {number} delay - Delay in milliseconds
  * @returns {Function} Debounced function
  */
 function debounce(func, delay = DEBOUNCE_DELAY) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

 /**
  * Shows validation error message
  * @param {string} elementId - ID of the error message element
  * @param {string} message - Error message to display
  */
 function showValidationError(elementId, message) {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.fontSize = "12px";
    errorElement.style.display = "block";
  }
}

/**
  * Hides validation error message
  * @param {string} elementId - ID of the error message element
  */
function hideValidationError(elementId) {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.style.display = "none";
  }
}

 /**
  * Makes API call to check if username/email already exists
  * @param {Object} payload - Data to send in request body
  * @returns {Promise<Object>} API response data
  */
 async function checkAvailability(payload) {
  const response = await fetch("/check-username", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return await response.json();
}
