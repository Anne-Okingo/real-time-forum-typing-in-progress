// Retrieves user data from localStorage or returns null if not found
export function getUserData() {
  const userData = localStorage.getItem("userData");
  return userData ? JSON.parse(userData) : null;
}

// Global state variables (Stores category,user,message,pagination,post data and flags for new post availability)
export let Categories = []; 
export let Users = [];      
export let Messages = [];  
export let Page = 1;       
export const Posts = [];    
export let newPostsAvailable = false; 

// Updates the newPostsAvailable flag
export function setNewPostsAvailable(value) {
  newPostsAvailable = value;
}