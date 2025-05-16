package handlers

import (
	"encoding/json"
	"net/http"
)

type PostDetailsResponse struct {
	Post    interface{} `json:"post"`
	Success bool        `json:"success"`
	Message string      `json:"message,omitempty"`
}

type ErrorResponse struct {
	Status  string `json:"status"`
	Success bool   `json:"success"`
	Message string `json:"message"`
}

func (h *Handler) PostDetails(w http.ResponseWriter, r *http.Request) {
	// Check if user is logged in
	userID, ok := r.Context().Value(UserIDKey).(string)
	if !ok {
		ServerErrorHandler(w, r)
		return
	}

	// Check if user has permission to view post details
	postID := r.URL.Query().Get("postID")
	if postID == "" {
		BadRequestHandler(w, r)
		return
	}

	// Fetch post details
	post, err := h.Users.GetPost(postID, userID)
	if err != nil {
		ServerErrorHandler(w, r)
		return
	}

	if post == nil {
		NotFoundHandler(w, r)
		return
	}

	// Prepare successful response
	response := PostDetailsResponse{
		Success: true,
		Post:    post,
	}

	// Write response
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(response); err != nil {
		ServerErrorHandler(w, r)
		return
	}
}
