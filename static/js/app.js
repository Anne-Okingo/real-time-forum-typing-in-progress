
 import { render } from "./uifunctions.js";
 import { signupTemplate, loginTemplate } from "./uitemplates.js";
 import { Homepage, FetchLoginApi, logouterror, SignupAPi } from "./api.js";
 import { validateEmail, validateUsername } from "./checkers.js";
 import { getUserData } from "./states.js";
 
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



 // VALIDATION FUNCTIONS
 
 /**
  * @param {HTMLElement} passwordInput - Password input element
  * @param {ValidationState} validationState - Validation state manager
  * @param {Function} checkAllValidations - Function to check all validations
  * @returns {Function} Password validation function
  */
 function createPasswordValidator(passwordInput, validationState, checkAllValidations) {
  return function validatePassword() {
    console.log("Checking password");
    const passwordValue = passwordInput.value.trim();
    
    const isValid = passwordValue.length >= MIN_PASSWORD_LENGTH && 
                   PASSWORD_REGEX.test(passwordValue);

    if (isValid) {
      hideValidationError("passwordcheck");
      validationState.isPasswordValid = true;
    } else {
      showValidationError(
        "passwordcheck", 
        "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character."
      );
      validationState.isPasswordValid = false;
    }
    
    checkAllValidations();
  };
}

 /**
  * Creates age validation function
  * @param {HTMLElement} ageInput - Age input element
  * @param {ValidationState} validationState - Validation state manager
  * @returns {Function} Age validation function
  */
 function createAgeValidator(ageInput, validationState) {
   return function validateAge() {
     const ageValue = parseInt(ageInput.value);
     const isValid = !isNaN(ageValue) && ageValue >= MIN_AGE && ageValue <= MAX_AGE;
 
     if (isValid) {
       hideValidationError("agecheck");
       validationState.isrightAge = true;
     } else {
       showValidationError(
         "agecheck", 
         "To access this website, you must be at least 18 years old"
       );
       validationState.isrightAge = false;
     }
   };
 }

  /**
   * @param {HTMLElement} nameInput - Name input element
   * @param {string} errorElementId - ID of error display element
   * @param {string} validationProperty - Property name in validation state
   * @param {ValidationState} validationState - Validation state manager
   * @param {Function} checkAllValidations - Function to check all validations
   * @returns {Function} Name validation function
   */
  function createNameValidator(nameInput, errorElementId, validationProperty, validationState, checkAllValidations) {
    return function validateName() {
      const nameValue = nameInput.value.trim();
      const validationResult = validateUsername(nameValue);
  
      if (validationResult === null) {
        hideValidationError(errorElementId);
        validationState[validationProperty] = true;
      } else {
        showValidationError(errorElementId, validationResult);
        validationState[validationProperty] = false;
      }
      
      checkAllValidations();
    };
  }
  

   /**
    * @param {HTMLElement} usernameInput - Username input element
    * @param {ValidationState} validationState - Validation state manager
    * @param {Function} checkAllValidations - Function to check all validations
    * @returns {Function} Username validation function
    */
   function createUsernameValidator(usernameInput, validationState, checkAllValidations) {
     return async function confirmName() {
       const username = usernameInput.value.trim().toLowerCase();
   
       try {
         // First check basic username format validation
         const formatValidation = validateUsername(username);
         if (formatValidation !== null) {
           showValidationError("nameavailable", formatValidation);
           validationState.isUsernameValid = false;
           checkAllValidations();
           return;
         }
   
         // Then check availability with server
         const data = await checkAvailability({ username });
         console.log(data, username, 1);
   
         if (data.success) {
           console.log(data.success);
           hideValidationError("nameavailable");
           validationState.isUsernameValid = true;
         } else {
           showValidationError("nameavailable", "Username already exists");
           validationState.isUsernameValid = false;
         }
       } catch (error) {
         console.error("Failed to fetch:", error);
         validationState.isUsernameValid = false;
       }   
       checkAllValidations();
     };
   }

    /**
     * @param {HTMLElement} emailInput - Email input element
     * @param {ValidationState} validationState - Validation state manager
     * @param {Function} checkAllValidations - Function to check all validations
     * @returns {Function} Email validation function
     */
    function createEmailValidator(emailInput, validationState, checkAllValidations) {
      return async function confirmEmail() {
        const email = emailInput.value.trim();
        
        // Debug logging to see what's happening
        console.log("=== EMAIL VALIDATION DEBUG ===");
        console.log("Raw email input:", emailInput.value);
        console.log("Trimmed email:", email);
        console.log("validateEmail() result:", validateEmail(email));
        console.log("Email length:", email.length);
        
        try {
          // Check server availability first (matches original logic)
          const data = await checkAvailability({ email });
          console.log("Server response:", data);
    
          // Check basic email format validation
          if (validateEmail(email)) {
            console.log("Email format is valid");
            hideValidationError("emailavailable");
            validationState.isEmailValid = true;
          } else {
            console.log("Email format is invalid");
            showValidationError("emailavailable", "Enter a valid email");
            validationState.isEmailValid = false;
          }
    
          // Server response has final say (just like original code)
          if (data.success) {
            console.log("Server says email is available");
            hideValidationError("emailavailable");
            validationState.isEmailValid = true;
          } else {
            console.log("Server says email already exists");
            showValidationError("emailavailable", "Email already exists!");
            validationState.isEmailValid = false;
          }
          
          console.log("Final validation state:", validationState.isEmailValid);
          console.log("=== END EMAIL VALIDATION ===");
        } catch (error) {
          console.error("Failed to fetch:", error);
          validationState.isEmailValid = false;
        }
        
        checkAllValidations();
      };
    }

     /**
      * Initializes and displays the signup form with validation
      */
     export function signup() {
       // Render signup template and update UI
       render(signupTemplate);
       document.querySelector(".button-1").style.cssText = "display: none";
       document.querySelector(".button-2").style.cssText = "display: block";
     
       // Get form elements
       const formElements = {
         username: document.getElementById("signup-username"),
         email: document.getElementById("signup-email"),
         firstName: document.getElementById("first-name"),
         lastName: document.getElementById("second-name"),
         password: document.getElementById("signup-password"),
         age: document.getElementById("age"),
         signupButton: document.getElementById("signup-form-button")
       };
     
       // Initialize validation state
       const validationState = new ValidationState();
     
       /**
        * Checks all validations and enables/disables signup button accordingly
        */
       function checkAllValidations() {
         if (formElements.signupButton) {
           formElements.signupButton.disabled = !validationState.areAllValid();
         }
       }
     
       // Create validation functions
       const validators = {
         username: createUsernameValidator(formElements.username, validationState, checkAllValidations),
         email: createEmailValidator(formElements.email, validationState, checkAllValidations),
         firstName: createNameValidator(formElements.firstName, "firstcheck", "isFirstNameValid", validationState, checkAllValidations),
         lastName: createNameValidator(formElements.lastName, "secondcheck", "isSecondNameValid", validationState, checkAllValidations),
         password: createPasswordValidator(formElements.password, validationState, checkAllValidations),
         age: createAgeValidator(formElements.age, validationState)
       };
     
       // Attach debounced event listeners to form inputs
       formElements.username.addEventListener("input", debounce(validators.username));
       formElements.email.addEventListener("input", debounce(validators.email));
       formElements.firstName.addEventListener("input", debounce(validators.firstName));
       formElements.lastName.addEventListener("input", debounce(validators.lastName));
       formElements.password.addEventListener("input", debounce(validators.password));
       formElements.age.addEventListener("input", debounce(validators.age));
     
       // Setup signup button
       if (formElements.signupButton) {
         formElements.signupButton.addEventListener("click", SignupAPi);
         formElements.signupButton.disabled = true; // Initially disable the button
       }
     }

      /**
       * Initializes and displays the login form
       */
      export function login() {
        // Render login template and update UI
        render(loginTemplate);
        document.querySelector(".button-2").style.cssText = "display: none";
        document.querySelector(".button-1").style.cssText = "display: block";
      
        // Setup login button
        const loginButton = document.getElementById("login-form-button");
        if (loginButton) {
          loginButton.addEventListener("click", FetchLoginApi);
        }
      }
      
      /**
       * Initialize the application when DOM is fully loaded
       */
      document.addEventListener("DOMContentLoaded", async () => {
        // Setup signup button event listener
        const signupButton = document.getElementById("signup-button");
        if (signupButton) {
          signupButton.addEventListener("click", signup);
        }
      
        // Setup login button event listener
        const loginButton = document.getElementById("login-button");
        if (loginButton) {
          loginButton.addEventListener("click", login);
        }
      
        // Setup logout button event listener
        const logoutButton = document.getElementById("logout-btn");
        if (logoutButton) {
          logoutButton.addEventListener("click", logouterror);
          return; // Exit early if user is logged in and logout button exists
        }
      
        // Check if user is already logged in
        const userData = getUserData();
        if (userData) {
          console.log(userData);
          Homepage(); // Show homepage for logged-in users
        } else {
          login(); // Show login form for new users
        }
      });
     
      
    
