import { API_ENDPOINTS } from "./apiendpoints.js";
import { login } from "./app.js";
import { headerTemplate, leftBar, startchat } from "./uitemplates.js";
import {
  Categories,
  getUserData,
  Users,
} from "./states.js";
import { displayCreate } from "./posts/createpost.js";
import { displayPosts } from "./posts/posts.js";
let UserData;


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


// Async function to initialize and render the homepage
export async function Homepage() {

  // Remove authentication UI elements if present clear login/signup forms after authentication
  const authdiv = document.getElementById("authentication");
  if (authdiv) {
    authdiv.remove(); 
  }

  // Initialize required data and connections eg post categories from API,user's data from storage/session
  await fetchCategories();
  UserData = getUserData();
  // Establish WebSocket connection for real-time updates
  await startSocket();
  await fetchUsers(UserData.userID);

  // Update header with user-specific information render header with username
  const header = document.querySelector("header.card");
  if (header) {
    const username = UserData.username;
    header.innerHTML = headerTemplate(username);
  }

  // Build main page structure
  const content = document.getElementById("body");
  content.innerHTML += leftBar(Categories); 
  content.innerHTML += `<div class="main-content" id="main"></div>`; 
  await displayPosts(); 
  content.innerHTML += rightBar(Users, UserData.username); 
  content.style.display = "grid"; 

  // Set up event listeners for interactive elements
  const create = document.getElementById("create-post-btn");
  if (create) {
    create.addEventListener("click", displayCreate); 
  }
  
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }
}

//handle logout functionality with handling errors
export function logouterror() {
  try {
    logout();
  } catch (error) {
    console.error('Logout failed:', error);
  }
}


/**
 * Asynchronously handles user logout by:
 * 1. Sending logout request to server
 * 2. Clearing client-side authentication data
 * 3. Redirecting to homepage
 */
async function logout() {
  try {
    const response = await fetch(API_ENDPOINTS.logout, {
      method: "POST", 
      credentials: "include", 
    });

    if (response.ok || response.status === 401) {
      // Remove user data from localStorage
      localStorage.removeItem("userData"); 
      localStorage.clear(); 
      
      window.location.href = "/";  
    } else {
      console.error("Logout failed with status:", response.status);
    }
  } catch (error) {
    console.error("Logout error:", error);
    localStorage.removeItem("userData");
    window.location.href = "/";
  }
}