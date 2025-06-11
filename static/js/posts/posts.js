import { allposts, singlepost, nullpost } from "../templates.js";
import { fetchPosts, fetchPostDetails } from "./fetchposts.js";
import { handleVoteClick } from "./likes.js";
import { displayCommentModal, handleCommentSubmission, closeCommentModal } from "./comments.js";
import { setupSidebarEventListener } from "./filter.js";
import { Posts, newPostsAvailable, setNewPostsAvailable } from "../states.js";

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
      const modal = document.getElementById("commentModal");
      const commentText = document.getElementById("commentText");
      const cancelComment = document.getElementById("cancelComment");
      const submitComment = document.getElementById("submitComment");

      const commentButton = e.target.closest(".comment-btn");
      currentPostId = commentButton.dataset.postId;

      cancelComment.addEventListener("click", () => {
        closeCommentModal(modal, currentPostId, commentText);
      });

      submitComment.addEventListener("click", async () => {
        await handleCommentSubmission(modal, commentText, currentPostId);
      });

      console.log(modal);
      displayCommentModal(modal, commentText);
      return;
    }

    // Handle post click (only if not clicking buttons)
    if (postElement && !e.target.closest(".buttons")) {
      await navigateToPost(e, mainContent);
      return;
    }
  });

  document
    .getElementById("new-posts-notification")
    .addEventListener("click", () => {
      if (newPostsAvailable) {
        document.getElementById("new-posts-notification").style.display =
          "none";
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