// Handle comment click event
export function handleCommentClick(modal, commentText) {
  modal.style.display = "flex";
  commentText.value = "";
  commentText.focus();
}

// Close comment modal and reset values
export function closeCommentModal(modal, currentPostId, commentText) {
  modal.style.display = "none";
  currentPostId = null;
  if (commentText) commentText.value = "";
}
export async function handleCommentSubmission(modal, commentText, currentPostId) {
  // Debugging: Check if commentText exists and is the right element
  console.log("Full commentText element:", commentText);
  
  if (!commentText) {
    console.error("commentText is null or undefined");
    alert("Comment system error: No comment field found");
    return;
  }

  // Check if it's a proper HTML element
  if (!(commentText instanceof HTMLTextAreaElement || commentText instanceof HTMLInputElement)) {
    console.error("commentText is not a text input element:", commentText);
    alert("Comment system error: Invalid comment field");
    return;
  }

  // Debug the current value
  console.log("Current commentText value:", commentText.value);
  console.log("Trimmed value:", commentText.value.trim());

  console.log("HEllo here is the currentPostId",currentPostId);

  if (!commentText.value.trim()) {
    console.warn("Empty comment submitted");
    alert("Comment cannot be empty");
    return;
  }

  if (!currentPostId) {
    console.error("No post ID provided");
    alert("Comment system error: No post selected");
    return;
  }

  try {
    console.log("Submitting comment for post:", currentPostId);
    const data = await submitComment(currentPostId, commentText.value.trim());
    
    console.log("Server response:", data);
    updateCommentCount(currentPostId, data.comments_count);
    closeCommentModal(modal, commentText);
    
    // Clear the input after successful submission
    commentText.value = "";
  } catch (error) {
    console.error("Submission error:", error);
    alert(error.message || "Failed to submit comment");
  }
}

// Submit comment to API
export async function submitComment(postId, comment) {
  const response = await fetch("/api/comments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      content_id: postId,
      comment: comment,
    }),
  });
  if (response.status === 401) {
    localStorage.removeItem("userData");
    localStorage.clear();
    window.location.href = "/";
    return;
  }

  if (!response.ok) {
    throw new Error("Failed to submit comment");
  }

  return response.json();
}

// Update comment count in UI
export function updateCommentCount(postId, count) {
  console.log("THis is the Postid", postId.value)
  const commentBtn = document.querySelector(
    `.comment-btn[data-post-id="${postId}"]`
  );
  if (!commentBtn) {
    console.error(
      `Could not find comment button with data-post-id="${postId}"`
    );
    return;
  }

  const commentSpan = commentBtn.querySelector("span");
  if (!commentSpan) {
    console.error("Could not find comment count span");
    return;
  }

  commentSpan.textContent = count;
}
