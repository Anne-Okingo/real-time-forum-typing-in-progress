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
    setupEventListeners(Posts);
  } catch (error) {
    handleError(error, "Error displaying posts:");
  }
}

// Render initial posts to the page
function loadInitialPosts(posts) {
  const mainContent = document.getElementById("main");
  mainContent.innerHTML = allposts(posts);
}