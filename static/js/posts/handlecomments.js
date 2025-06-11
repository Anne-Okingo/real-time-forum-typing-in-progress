// Handle comment modal display and interaction
export function displayCommentModal(modal, commentText) {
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