// Handle comment modal display and interaction
export function displayCommentModal(modal, commentText) {
  modal.style.display = "flex";
  commentText.value = "";
  commentText.focus();
}
