import { API_ENDPOINTS } from "./apiendpoints.js";
import { login } from "./app.js";

async function FetchFromAPI(url, data){
  try {

    const response = await fetch(url,
      {
        method: "POST",
        header: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(data),
      }
    );
  
    const jsonResponse = await response.json();
  
    if (!response.ok){
      throw new Error(
        jsonResponse.message || `Http ERROR! status: ${response.status}`
      );
    }
    return jsonResponse
  }catch(error){
    console.error("API error")
  }
}



/**
 * Handles user login by validating credentials and authenticating with the server
 * @param {Event} event - The form submission event
 */
export async function FetchLoginApi(event) {
  // This stops the browser from reloading the page when the form is submitted
  if (event) event.preventDefault();

  const username = document.getElementById("login-username").value.toLowerCase();
  const password = document.getElementById("login-password").value;


  if (username.trim() == "" || password.trim() == "") {
    alert("Login Credentials required");
    return;
  }

  try {
    // Make API call to authenticate user
    const response = await FetchFromAPI(API_ENDPOINTS.login, {
      username,
      password,
    });

    // if it is a successful login response store user data in localStorage to maintain session
    if (response.success) {
      localStorage.setItem("userData", JSON.stringify(response.data));
      
      //delay allows any pending operations to complete
      setTimeout(Homepage, 100);
    } else {
      console.log(response.message);
      alert(response.message);
    }
  } catch (error) {
    console.error("Login Failed", error);
    
    // Update the DOM to show error message to user
    const errorMessage = document.getElementById("logincheck");
    errorMessage.textContent = "Invalid credentials";
    errorMessage.style.display = "block";
  }
}


// Async function to handle user signup
export async function SignupAPi(event) {
  // Prevent default form submission behavior to handle it asynchronously
  if (event) event.preventDefault();

  const password = document.getElementById("signup-password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  // Client-side validation: Check if passwords match
  if (password !== confirmPassword) {
    alert("passwords do not match");
    return;
  }

  // Create user data object from form inputs
  const userData = {
    firstName: document.getElementById("first-name").value, 
    lastName: document.getElementById("second-name").value, 
    username: document.getElementById("signup-username").value, 
    email: document.getElementById("signup-email").value, 
    gender: document.getElementById("gender").value,
    age: parseInt(document.getElementById("age").value, 10), 
    password, 
  };

  try {
    // Send signup request to the API endpoint with user data
    const response = await FetchFromAPI(API_ENDPOINTS.signup, userData);

    // Handle API response if successful, call login function (redirect or set session)
    if (response.success) {
      login(); 
    } else {
      alert(response.message); 
    }
  } catch (error) {
    console.error("signup failed:", error);
  }
}