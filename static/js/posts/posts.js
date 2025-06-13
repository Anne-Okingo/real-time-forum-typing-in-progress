import { allposts, singlepost, nullpost } from "../uitemplates.js";
import { fetchPosts, fetchPostDetails } from "./fetchposts.js";
import { handleVoteClick } from "./likes.js";
import { handleCommentClick, handleCommentSubmission, closeCommentModal } from "./comments.js";
import { setupSidebarEventListener } from "./filter.js";
import { Posts, newPostsAvailable, setNewPostsAvailable } from "../states.js";

let currentPostId = null

export async function renderPosts() {
  try {
    const posts = await fetchPosts();
    Posts.length = 0;
    Posts.push(...posts);

    loadInitialPosts(Posts);
    initEventListeners(Posts);
  } catch (error) {
    handleErrors(error, "Error displaying posts:");
  }
}

// Render initial posts to the page
function loadInitialPosts(posts) {
  const mainContent = document.getElementById("main");
  mainContent.innerHTML = allposts(posts);
}

// initialize all event listeners
function initEventListeners(posts) {
  setTimeout(() => {
    const mainContent = document.getElementById("main");
    const leftSidebar = document.querySelector(".sidebar-left");
    if (!mainContent || !leftSidebar) {
      console.error("Could not find main element");
      return;
    }
    InitContentListeners(mainContent);
    setupSidebarEventListener(leftSidebar, posts, mainContent);
  });
}

function InitContentListeners(mainContent) {
  // Get modal elements ONCE (better performance)
  const modal = document.getElementById("commentModal");
  const commentText = document.getElementById("commentText");
  const cancelComment = document.getElementById("cancelComment");
  const submitComment = document.getElementById("submitComment");

  // Set up modal event listeners ONCE
  cancelComment.addEventListener("click", () => {
    closeCommentModal(modal, commentText);
  });

  submitComment.addEventListener("click", async () => {
    const commentValue = commentText.value.trim();
    
    if (!currentPostId || !commentValue) {
      if (!currentPostId) {
        console.error('No post selected');
        alert('Please select a post to comment on');
      }
      if (!commentValue) {
        console.error('Empty comment');
        alert('Comment cannot be empty');
      }
      return;
    }

    try {
      await handleCommentSubmission(modal, commentText, currentPostId);
    } catch (error) {
      console.error('Comment submission failed:', error);
      alert('Failed to submit comment');
    }
  });

  // Main click handler
  mainContent.addEventListener("click", async (e) => {
    console.log("clicked");
    
    // Stop handling if the click was on a link
    if (e.target.closest("a")) return;

    // Check for specific button clicks first
    const votingButton = e.target.closest(".upvote-btn, .downvote-btn");
    const commentButton = e.target.closest(".comment-btn");
    const postElement = e.target.closest(".post");

    // Handle vote buttons
    if (votingButton) {
      await handleVoteClick(e);
      return;
    }

    // Handle comment button
    if (commentButton) {
      currentPostId = commentButton.getAttribute('data-post-id');
      console.log('Current Post ID:', currentPostId);
      
      if (!currentPostId) {
        console.error('No data-post-id found on:', commentButton);
        return;
      }
      
      handleCommentClick(modal, commentText);
      return;
    }

    // Handle post click (only if not clicking buttons)
    if (postElement && !e.target.closest(".buttons")) {
      await navigateToPost(e, mainContent);
      return;
    }
  });

  // New posts notification handler
  document.getElementById("new-posts-notification").addEventListener("click", () => {
    if (newPostsAvailable) {
      document.getElementById("new-posts-notification").style.display = "none";
      setNewPostsAvailable(false);
      mainContent.innerHTML = allposts(Posts);
    }
  });
}

async function navigateToPost(e, mainContent) {
  const postArticle = e.target.closest(".post");
  const postId = postArticle.getAttribute("data-post-id");

  try {
    const postDetails = await fetchPostDetails(postId);
    mainContent.innerHTML = singlepost(postDetails.post);
    return true;
  } catch (error) {
    console.error("Error fetching post details:", error);
    return false;
  }
}

// Handle errors
function handleErrors(error, message) {
  console.error(message, error);
  const content = document.getElementById("main");
  content.innerHTML = nullpost();
}