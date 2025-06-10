import { allposts, singlepost, nullpost } from "../templates.js";
import { fetchPosts, fetchPostDetails } from "./fetchposts.js";
import { handleVoteClick } from "./likes.js";
import { handleCommentClick, handleCommentSubmission, closeCommentModal } from "./comments.js";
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
    handleError(error, "Error displaying posts:");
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
    setupMainContentListeners(mainContent);
    setupSidebarEventListener(leftSidebar, posts, mainContent);
  });
}