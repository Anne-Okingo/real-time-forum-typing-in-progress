

import { API_ENDPOINTS } from "./apiendpoints.js";
import { login } from "./app.js";
import { headerTemplate, leftBar, startchat } from "./uitemplates.js";
import {
  Categories,
  getUserData,
  Users,
  Messages,
  Posts,
  setNewPostsAvailable,
} from "./states.js";
import { renderCreatePostForm } from "./posts/createpost.js";
import { renderPosts } from "./posts/posts.js";
import { updatePostVoteCounts } from "./posts/handlelikes.js";
import { updateCommentCount } from "./posts/comments.js";

let Sender = [];
let Reciever = [];
let Socket;
let UserData;
const typingTimers = {};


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

// Initializes and manages WebSocket connection for real-time features
 
async function startSocket() {
  // Establish WebSocket connection 
  Socket = new WebSocket(
    `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}${window.location.host}/ws`
  );


  Sender = [UserData.username, UserData.userID];

  // WebSocket connection opened handler
  Socket.onopen = () => {
    const data = {
      senderId: Sender[1],  
      name: Sender[0],    
    };
    Socket.send(JSON.stringify(data));
    console.log("Connected to WebSocket server");
  };

  // WebSocket message handler (processes all incoming real-time events)
  Socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    // Handle typing indicator messages
    if (data.istyping === true) {
      if (data.senderId === Reciever[1]) {
        displaytyping();  
      }
      typingonlist(data.senderId); 
    
    // Handle regular chat messages  
    } else if (data.senderId && !data.type) {
    
      if (data.senderId === Reciever[1]) {
        addMessage(Reciever[0], data.message); 
      }
      newusers();  
      showNotification(
        data.sendername,
        `New Message from ${data.sendername}`,
        data.senderId
      );
    
    // Handle user online status changes
    } else if (data.userId) {
      if (data.userId !== Sender[1] && data.online === true) {
        showNotification(data.name, `${data.name} is online`, data.userId);
        newusers();  // Refresh user list
      }
      ChangeOnlineStatus(data.userId, data.online);  
    
    // Handle new post notifications
    } else if (data.type === "new_post") {
      if (data.senderId !== Sender[1]) {  
        Posts.unshift(data.post);  
        showNewPostsNotification();  
      }
    
    // Handle post interactions (likes, shares)
    } else if (data.type === "interaction") {
      if (data.senderId !== Sender[1]) {  
        updatePostVoteCounts(data); 
      }
    
    // Handle new comments
    } else if (data.type === "comment") {
      if (data.senderId !== Sender[1]) { 
        updateCommentCount(data.post.content_id, data.post.comments_count);
      }
    }
  };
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
  await renderPosts(); 
  content.innerHTML += rightBar(Users, UserData.username); 
  content.style.display = "grid"; 

  // Set up event listeners for interactive elements
  const create = document.getElementById("create-post-btn");
  if (create) {
    create.addEventListener("click", renderCreatePostForm); 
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

//async function to fetch all users
export async function fetchUsers(user) {
  try {
    const response = await fetch(API_ENDPOINTS.allusers, {
      method: "POST",
      credentials: "include",
      body: JSON.stringify({ username: user }),
    });
    if (response.status === 401) {
      localStorage.removeItem("userData");
      localStorage.clear();
      window.location.href = "/";
      return;
    }

    if (response.ok) {
      const responseData = await response.json();

      Users.length = 0; // Clear the array
      Users.push(...responseData.data);
    } else {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  } catch (error) {
    console.error("Error fetching users", error);
  }
}

// asynchronous function to
export async function fetchCategories() {
  try {
    const response = await fetch(API_ENDPOINTS.categories, {
      method: "GET",
      credentials: "include",
    });
    if (response.status === 401) {
      localStorage.removeItem("userData");
      localStorage.clear();
      window.location.href = "/";
      return;
    }
    if (response.ok) {
      const responseData = await response.json();

      Categories.length = 0; // Clear the array
      Categories.push(...responseData.data);
    } else {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  } catch (error) {
    console.error("Error fetching categories", error);
  }
}

 //builds a custom user list UI component, excluding the current user and indicating who's online or offline
const reorder = (users, username) => `
    <h3>All Users</h3>
    <ul id="users">
      ${users
        .map((user) => {
          // Only create a list item if the user's name is not the same as the current username
          if (user.name !== username) {
            // Determine the color based on the user's online status
            const statusColor = user.online
              ? "rgb(0, 255, 0)"
              : "rgb(255, 255, 255)";
            return `
              <li>
                <a href="#" class="chat-link" id="${
                  user.id
                }" style="color: ${statusColor};" onclick="Chat('${
              user.name
            }','${user.id}')">
              <div class="profile-container">
                 <img src="static/images/default-avatar.png" alt="author avatar" class="avatar">
                 <div class="online-indicator ${
                   user.online ? "" : "offline"
                 }"></div>
              </div>
                  <span id="user-${user.id}" class="user">${user.name}</span>
                </a>
              </li>
              <hr>`;
          }
          return ""; // Skip this user
        })
        .join("")}
    </ul>
`;

 //a template function that generates HTML for a right sidebar displaying a list of users with their online status and chat functionality.
const rightBar = (users, username) => `
  <div class="sidebar-right" id="userlist">
    <h3>All Users</h3>
    <ul id="users">
      ${users
        .map((user) => {
          // Only create a list item if the user's name is not the same as the current username
          if (user.name !== username) {
            // Determine the color based on the user's online status
            const statusColor = user.online
              ? "rgb(0, 255, 0)"
              : "rgb(255, 255, 255)";
            return `
              <li>
                <a href="#" class="chat-link" id="${
                  user.id
                }" style="color: ${statusColor};" onclick="Chat('${
              user.name
            }','${user.id}')">
              <div class="profile-container">
                 <img src="static/images/default-avatar.png" alt="author avatar" class="avatar">
                 <div class="online-indicator ${
                   user.online ? "" : "offline"
                 }"></div>
              </div>
                  <span id="user-${user.id}" class="user">${user.name}</span>
                </a>
              </li>
              <hr>`;
          }
          return ""; // Skip this user
        })
        .join("")}
    </ul>
  </div>
`;

async function newusers() {
  await fetchUsers(UserData.userID);  
  
  // Get reference to user list container in DOM
  const user = document.getElementById("userlist");
  
  // Rebuild user list UI with updated data in reorder() sorts users (typically puts online users first)
  user.innerHTML = reorder(Users, UserData.username);
}

function sendTyping() {
  const data = {
    senderId: Sender[1],
    sendername: Sender[0],
    receiverId: Reciever[1],
    istyping: true,
  };
  Socket.send(JSON.stringify(data));
}

function displaytyping() {
  // Show the typing indicator in the chat container
  const animation = document.querySelector(".typing-animation");
  const chatMessages = document.getElementById("chat-messages");

  if (animation) {
    animation.classList.add("active");
    chatMessages.scrollTop = chatMessages.scrollHeight;
    if (typingTimers["typing"]) {
      clearTimeout(typingTimers["typing"]);
    }
    typingTimers["typing"] = setTimeout(() => {
      animation.classList.remove("active");
    }, 1000);
  }
}

function typingonlist(userId) {
  console.log("receive typing");
  const list = document.getElementById(`user-${userId}`);

  if (list) {
    list.style.color = "rgb(49, 238, 11)";
    if (!list.innerHTML.includes("(Typing ...)")) {
      list.innerHTML += " (Typing ...)";
    }

    // Clear the previous timeout if typing continues
    if (typingTimers[userId]) {
      clearTimeout(typingTimers[userId]);
    }

    // Set a timeout to remove the indicator after inactivity
    typingTimers[userId] = setTimeout(() => {
      list.style.color = "rgb(49, 238, 11)"; // Reset to default color
      list.innerHTML = list.innerHTML.replace(" (Typing ...)", "");
      delete typingTimers[userId];
    }, 1000);
  }
}


function showNewPostsNotification() {
  const notification = document.getElementById("new-posts-notification");
  notification.style.display = "flex";
  setNewPostsAvailable(true);
}

// Updates the visual status indicator for a user in the UI
function ChangeOnlineStatus(id, online) {

  const list = document.getElementById(id);
  
  // Only proceed if the element exists
  if (list) {
    // Update text color based on online status
    if (online) {
      list.style.color = "rgb(0, 255, 0)";
    } else {
      list.style.color = "rgb(255, 255, 255)"; 
    }

    // Find the online status indicator element (if it exists)
    const indicator = list.querySelector(".online-indicator");
    if (indicator) {
    
      if (online) {
        indicator.classList.remove("offline"); 
      } else {
        indicator.classList.add("offline"); 
      }
    }
  }
}

// Initializes a chat interface with another user
window.Chat = async function (username, id) {
  console.log(`Starting chat with ${username}`);
  
  const mainSection = document.getElementById("main");
  mainSection.innerHTML = startchat(username);
  
  let page = 1;
  let isLoading = false;
  let hasMoreMessages = true;
  
  // Store recipient info globally [username, id]
  Reciever = [username, id];
  
  await fetchMessages();
  await displayMessages(page);
  
  // Set up infinite scroll for message history with throttling
  const chatMessages = document.getElementById("chat-messages");
  if (chatMessages) {
    let lastScrollTime = 0;
    const scrollThrottleDelay = 300; // 300ms throttle for scroll
    
    chatMessages.addEventListener("scroll", async () => {
      const now = Date.now();
      
      // Throttle scroll events - only execute once every 300ms
      if (now - lastScrollTime < scrollThrottleDelay) {
        return;
      }
      
      if (chatMessages.scrollTop === 0 && !isLoading && hasMoreMessages) {
        lastScrollTime = now;
        isLoading = true;
        
        // Check if there are more messages to load
        const totalMessages = Messages.length;
        const nextPageStart = page * 10;
        
        if (nextPageStart >= totalMessages) {
          hasMoreMessages = false;
          isLoading = false;
          console.log("No more messages to load");
          return;
        }
        
        page++;
        console.log(`Loading page ${page} - showing 10 more messages`);
        await displayMessages(page);
        
        // Check if we've reached the end after this load
        const newPageStart = page * 10;
        if (newPageStart >= totalMessages) {
          hasMoreMessages = false;
          console.log("Reached end of messages");
        }
        
        isLoading = false;
      }
    });
  }
  
  // Set up message sending functionality
  const sendBtn = document.getElementById("send-btn");
  if (sendBtn) {
    sendBtn.addEventListener("click", sendMessage);
  }
  
  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  });
  
  // Set up typing indicator with throttling
  const chatInput = document.getElementById("chat-textarea");
  if (chatInput) {
    let lastTypingTime = 0;
    const typingThrottleDelay = 1000; // 1 second throttle for typing
    
    chatInput.addEventListener("input", () => {
      const now = Date.now();
      
      // Throttle typing events - only execute once every 1000ms
      if (now - lastTypingTime >= typingThrottleDelay) {
        lastTypingTime = now;
        sendTyping();
        console.log("Typing indicator sent");
      }
    });
  }
  
  // Set up chat close button
  const closechat = document.getElementById("closechat");
  if (closechat) {
    closechat.addEventListener("click", async () => {
      await renderPosts();
    });
  }
};

function sendMessage() {
  const messageInput = document.getElementById("chat-textarea");
  const message = messageInput.value;

  if (message && message.trim().length > 0) {
    const data = {
      senderId: Sender[1],
      sendername: Sender[0],
      receiverId: Reciever[1],
      message: message,
    };
    Socket.send(JSON.stringify(data));
    addMessage(Sender[0], message); // Display the message locally
    messageInput.value = ""; // Clear input field
  }

  newusers();
}



async function fetchMessages() {
  try {
    const response = await fetch(API_ENDPOINTS.messages, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ senderId: Sender[1], receiverId: Reciever[1] }),
    });
    if (response.status === 401) {
      localStorage.removeItem("userData");
      localStorage.clear();
      window.location.href = "/";
      return;
    }
    if (response.ok) {
      let responseData = await response.json();

      Messages.length = 0; // Clear the array
      Messages.push(...responseData);
      console.log(Messages);
    } else {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  } catch (error) {
    console.error("Error fetching messages", error);
  }
}

function addMessage(sender, message, time, single = true) {
  const chatMessages = document.getElementById("chat-messages");
  if (!chatMessages) return;

  const isCurrentUser = sender === UserData.username;

  // Create a wrapper for alignment
  const wrapperDiv = document.createElement("div");
  wrapperDiv.classList.add(
    "message-wrapper",
    isCurrentUser ? "sent-wrapper" : "received-wrapper"
  );

  const messageDiv = document.createElement("div");
  messageDiv.classList.add("message", isCurrentUser ? "sent" : "received");

  if (time === undefined) {
    time = new Date().getTime();
  }

  // Add message content
  messageDiv.innerHTML = `
    <div class="message-info">
      <span class="sender">${escapeChars(sender)}</span>
      <span class="time">${formatTimestamp(time)}</span>
    </div>
    <div class="content">${escapeChars(message)}</div>
  `;

  // Append message inside its wrapper
  wrapperDiv.appendChild(messageDiv);

  // Append the message to the chat
  if (single) {
    chatMessages.appendChild(wrapperDiv);
  } else {
    chatMessages.prepend(wrapperDiv);
  }

  // Ensure smooth scrolling to the latest message
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function displayMessages(page) {
  const chatMessages = document.getElementById("chat-messages");
  if (!chatMessages) return;

  // Store the current scroll height
  const scrollHeightBefore = chatMessages.scrollHeight;
  const start = (page - 1) * 10;
  const end = page * 10;
  console.log(`Page: ${page}, Start: ${start}, End: ${end}`);
  const messages = Messages.slice(start, end);
  console.log(messages);

  // Add messages to the chat
  messages.map((message) =>
    addMessage(
      message.sender_username,
      message.message,
      message.timestamp,
      false
    )
  );

  // Restore the scroll position to maintain the user's view
  if (page > 1) {
    const scrollHeightAfter = chatMessages.scrollHeight;
    chatMessages.scrollTop = scrollHeightAfter - scrollHeightBefore;
  } else {
    // Scroll to the bottom if it's the first page
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}


function showNotification(senderName, message, id) {
  // Play notification sound
  const audio = new Audio("static/audios/notification.mp3");
  console.log("should play");
  audio.play();

  // Create the notification element
  const notification = document.createElement("div");
  notification.className = "notification";
  notification.textContent = message;

  // Add a click event listener to the notification
  notification.addEventListener("click", () => {
    Chat(senderName, id); // Call the Chat function with the sender's name and ID
    notification.remove(); // Remove the notification after clicking
  });

  // Append the notification to the body
  document.body.appendChild(notification);

  // Remove the notification after 5 seconds
  setTimeout(() => {
    notification.remove();
  }, 5000);
}


function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMinutes = Math.floor((now - date) / (1000 * 60));
  const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

  // Format time as "09:40 AM"
  const formattedTime = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  // If message is from today
  if (diffInDays === 0) {
    if (diffInMinutes < 60) {
      // Show "X minutes ago" for messages less than an hour old
      return diffInMinutes <= 1 ? "just now" : `${diffInMinutes} minutes ago`;
    }
    return `today at ${formattedTime}`;
  }

  // If message is from yesterday
  if (diffInDays === 1) {
    return `yesterday at ${formattedTime}`;
  }

  // For older messages, show full date
  const formattedDate = date
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
    .replace(/\//g, "-");

  return `${formattedDate} at ${formattedTime}`;
}

// Helper function to escape HTML content
function escapeChars(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
