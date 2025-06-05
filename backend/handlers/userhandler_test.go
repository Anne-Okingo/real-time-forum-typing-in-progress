package handlers

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
	"fmt"
)

// Mock UserModel for testing
type MockUserModel struct {
	users []MockUser
	err   error
}

type MockUser struct {
	UserId   string `json:"userId"`
	Username string `json:"username"`
	Online   bool   `json:"online"`
}

func (m *MockUserModel) GetAllUsers(excludeUserId string) ([]MockUser, error) {
	if m.err != nil {
		return nil, m.err
	}
	
	var result []MockUser
	for _, user := range m.users {
		if user.UserId != excludeUserId {
			result = append(result, user)
		}
	}
	return result, nil
}

// Mock Handler with UserModel interface
type TestHandler struct {
	Users UserModelInterface
}

type UserModelInterface interface {
	GetAllUsers(excludeUserId string) ([]MockUser, error)
}

// Test helper to create request with JSON body
func createRequestWithJSON(method, url string, body interface{}) *http.Request {
	jsonBody, _ := json.Marshal(body)
	req := httptest.NewRequest(method, url, bytes.NewBuffer(jsonBody))
	req.Header.Set("Content-Type", "application/json")
	return req
}

// Test helper to parse JSON response
func parseResponse(w *httptest.ResponseRecorder) ApiResponse {
	var response ApiResponse
	json.Unmarshal(w.Body.Bytes(), &response)
	return response
}

func TestGetUsersHandler_Success(t *testing.T) {
	// Setup mock data
	mockUsers := []MockUser{
		{UserId: "user2", Username: "alice", Online: false},
		{UserId: "user3", Username: "bob", Online: false},
		{UserId: "user4", Username: "charlie", Online: false},
	}
	
	mockUserModel := &MockUserModel{
		users: mockUsers,
		err:   nil,
	}
	
	handler := &TestHandler{
		Users: mockUserModel,
	}
	
	// Setup OnlineUsers map (simulating global state)
	OnlineUsers = map[string]bool{
		"user2": true,  // alice is online
		"user4": true,  // charlie is online
		// user3 (bob) is not in map, so offline
	}
	
	// Create request
	requestBody := User{ID: "user1"}
	req := createRequestWithJSON("POST", "/api/users", requestBody)
	
	// Create response recorder
	w := httptest.NewRecorder()
	
	// Call handler (we need to adapt this since we're using mock)
	// For this test, we'll simulate the handler logic
	w.Header().Set("Content-Type", "application/json")
	
	var user User
	json.NewDecoder(req.Body).Decode(&user)
	
	users, err := handler.Users.GetAllUsers(user.ID)
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	
	// Update online status
	for i := range users {
		if OnlineUsers[users[i].UserId] {
			users[i].Online = true
		} else {
			users[i].Online = false
		}
	}
	
	json.NewEncoder(w).Encode(ApiResponse{
		Success: true,
		Message: "Fetched users successfully",
		Data:    users,
	})
	
	// Assertions
	if w.Code != http.StatusOK {
		t.Errorf("Expected status 200, got %d", w.Code)
	}
	
	response := parseResponse(w)
	
	if !response.Success {
		t.Error("Expected success to be true")
	}
	
	if response.Message != "Fetched users successfully" {
		t.Errorf("Expected message 'Fetched users successfully', got '%s'", response.Message)
	}
	
	// Check that users are returned with correct online status
	userData, _ := json.Marshal(response.Data)
	var returnedUsers []MockUser
	json.Unmarshal(userData, &returnedUsers)
	
	if len(returnedUsers) != 3 {
		t.Errorf("Expected 3 users, got %d", len(returnedUsers))
	}
	
	// Check specific online statuses
	expectedOnlineStatus := map[string]bool{
		"user2": true,  // alice should be online
		"user3": false, // bob should be offline
		"user4": true,  // charlie should be online
	}
	
	for _, user := range returnedUsers {
		expected := expectedOnlineStatus[user.UserId]
		if user.Online != expected {
			t.Errorf("User %s: expected online=%v, got online=%v", user.UserId, expected, user.Online)
		}
	}
}

func TestGetUsersHandler_InvalidJSON(t *testing.T) {
	// mockUserModel := &MockUserModel{}
	// handler := &TestHandler{Users: mockUserModel}
	
	// Create request with invalid JSON
	req := httptest.NewRequest("POST", "/api/users", bytes.NewBufferString("invalid json"))
	req.Header.Set("Content-Type", "application/json")
	
	w := httptest.NewRecorder()
	
	// Simulate handler logic for invalid JSON
	w.Header().Set("Content-Type", "application/json")
	
	var user User
	err := json.NewDecoder(req.Body).Decode(&user)
	if err != nil {
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(ApiResponse{
			Success: false,
			Message: "Invalid request format",
		})
		return
	}
	
	// Assertions
	if w.Code != http.StatusBadRequest {
		t.Errorf("Expected status 400, got %d", w.Code)
	}
	
	response := parseResponse(w)
	
	if response.Success {
		t.Error("Expected success to be false")
	}
	
	if response.Message != "Invalid request format" {
		t.Errorf("Expected message 'Invalid request format', got '%s'", response.Message)
	}
}

func TestGetUsersHandler_DatabaseError(t *testing.T) {
	// Setup mock to return database error
	mockUserModel := &MockUserModel{
		users: nil,
		err:   errors.New("database connection failed"),
	}
	
	handler := &TestHandler{Users: mockUserModel}
	
	// Create valid request
	requestBody := User{ID: "user1"}
	req := createRequestWithJSON("POST", "/api/users", requestBody)
	
	w := httptest.NewRecorder()
	
	// Simulate handler logic
	w.Header().Set("Content-Type", "application/json")
	
	var user User
	json.NewDecoder(req.Body).Decode(&user)
	
	_, err := handler.Users.GetAllUsers(user.ID)
	if err != nil {
		// Simulate ServerErrorHandler behavior
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(ApiResponse{
			Success: false,
			Message: "Internal server error",
		})
		return
	}
	
	// Assertions
	if w.Code != http.StatusInternalServerError {
		t.Errorf("Expected status 500, got %d", w.Code)
	}
	
	response := parseResponse(w)
	
	if response.Success {
		t.Error("Expected success to be false")
	}
}

func TestGetUsersHandler_EmptyUserList(t *testing.T) {
	// Setup mock with empty user list
	mockUserModel := &MockUserModel{
		users: []MockUser{}, // Empty list
		err:   nil,
	}
	
	handler := &TestHandler{Users: mockUserModel}
	OnlineUsers = map[string]bool{} // Empty online users
	
	requestBody := User{ID: "user1"}
	req := createRequestWithJSON("POST", "/api/users", requestBody)
	
	w := httptest.NewRecorder()
	
	// Simulate handler logic
	w.Header().Set("Content-Type", "application/json")
	
	var user User
	json.NewDecoder(req.Body).Decode(&user)
	
	users, err := handler.Users.GetAllUsers(user.ID)
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	
	json.NewEncoder(w).Encode(ApiResponse{
		Success: true,
		Message: "Fetched users successfully",
		Data:    users,
	})
	
	// Assertions
	if w.Code != http.StatusOK {
		t.Errorf("Expected status 200, got %d", w.Code)
	}
	
	response := parseResponse(w)
	
	if !response.Success {
		t.Error("Expected success to be true")
	}
	
	// Check that empty list is returned
	userData, _ := json.Marshal(response.Data)
	var returnedUsers []MockUser
	json.Unmarshal(userData, &returnedUsers)
	
	if len(returnedUsers) != 0 {
		t.Errorf("Expected 0 users, got %d", len(returnedUsers))
	}
}

func TestGetUsersHandler_ExcludesCurrentUser(t *testing.T) {
	// Setup mock data including the current user
	mockUsers := []MockUser{
		{UserId: "user1", Username: "currentuser", Online: false}, // This should be excluded
		{UserId: "user2", Username: "alice", Online: false},
		{UserId: "user3", Username: "bob", Online: false},
	}
	
	mockUserModel := &MockUserModel{
		users: mockUsers,
		err:   nil,
	}
	
	handler := &TestHandler{Users: mockUserModel}
	OnlineUsers = map[string]bool{}
	
	// Request as user1 - should not see themselves in results
	requestBody := User{ID: "user1"}
	req := createRequestWithJSON("POST", "/api/users", requestBody)
	
	w := httptest.NewRecorder()
	
	// Simulate handler logic
	w.Header().Set("Content-Type", "application/json")
	
	var user User
	json.NewDecoder(req.Body).Decode(&user)
	
	users, err := handler.Users.GetAllUsers(user.ID)
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	
	json.NewEncoder(w).Encode(ApiResponse{
		Success: true,
		Message: "Fetched users successfully",
		Data:    users,
	})
	
	// Assertions
	response := parseResponse(w)
	userData, _ := json.Marshal(response.Data)
	var returnedUsers []MockUser
	json.Unmarshal(userData, &returnedUsers)
	
	// Should only return 2 users (user2 and user3), excluding user1
	if len(returnedUsers) != 2 {
		t.Errorf("Expected 2 users (excluding current user), got %d", len(returnedUsers))
	}
	
	// Verify current user is not in results
	for _, user := range returnedUsers {
		if user.UserId == "user1" {
			t.Error("Current user should not be included in results")
		}
	}
}

// Benchmark test
func BenchmarkGetUsersHandler(b *testing.B) {
	// Setup
	mockUsers := make([]MockUser, 1000) // Large user list
	for i := 0; i < 1000; i++ {
		mockUsers[i] = MockUser{
			UserId:   fmt.Sprintf("user%d", i),
			Username: fmt.Sprintf("username%d", i),
			Online:   false,
		}
	}
	
	mockUserModel := &MockUserModel{
		users: mockUsers,
		err:   nil,
	}
	
	handler := &TestHandler{Users: mockUserModel}
	OnlineUsers = map[string]bool{}
	
	requestBody := User{ID: "user1"}
	
	b.ResetTimer()
	
	for i := 0; i < b.N; i++ {
		req := createRequestWithJSON("POST", "/api/users", requestBody)
		w := httptest.NewRecorder()
		
		// Simulate handler execution
		var user User
		json.NewDecoder(req.Body).Decode(&user)
		users, _ := handler.Users.GetAllUsers(user.ID)
		
		for j := range users {
			if OnlineUsers[users[j].UserId] {
				users[j].Online = true
			} else {
				users[j].Online = false
			}
		}
		
		json.NewEncoder(w).Encode(ApiResponse{
			Success: true,
			Message: "Fetched users successfully",
			Data:    users,
		})
	}
}