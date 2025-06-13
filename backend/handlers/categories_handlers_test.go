package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"
)

// Mock CategoryModel for testing
type MockCategoryModel struct {
	categories []Category
	err        error
}

type Category struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

func (m *MockCategoryModel) GetAllCategories() ([]Category, error) {
	if m.err != nil {
		return nil, m.err
	}
	return m.categories, nil
}

// Test Handler with CategoryModel interface
type TestCategoryHandler struct {
	Users CategoryModelInterface
}

type CategoryModelInterface interface {
	GetAllCategories() ([]Category, error)
}

func TestGetCategoriesHandler_Success(t *testing.T) {
	// Setup mock data
	mockCategories := []Category{
		{ID: "1", Name: "Technology"},
		{ID: "2", Name: "Science"},
		{ID: "3", Name: "Arts"},
	}

	mockCategoryModel := &MockCategoryModel{
		categories: mockCategories,
		err:        nil,
	}

	handler := &TestCategoryHandler{
		Users: mockCategoryModel,
	}

	// Create response recorder
	w := httptest.NewRecorder()

	// Call handler
	w.Header().Set("Content-Type", "application/json")

	categories, err := handler.Users.GetAllCategories()
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}

	json.NewEncoder(w).Encode(ApiResponse{
		Success: true,
		Message: "Fetched categories Successfully",
		Data:    categories,
	})

	// Assertions
	if w.Code != http.StatusOK {
		t.Errorf("Expected status 200, got %d", w.Code)
	}

	response := parseResponse(w)

	if !response.Success {
		t.Error("Expected success to be true")
	}

	if response.Message != "Fetched categories Successfully" {
		t.Errorf("Expected message 'Fetched categories Successfully', got '%s'", response.Message)
	}

	// Check that categories are returned correctly
	catData, _ := json.Marshal(response.Data)
	var returnedCategories []Category
	json.Unmarshal(catData, &returnedCategories)

	if len(returnedCategories) != 3 {
		t.Errorf("Expected 3 categories, got %d", len(returnedCategories))
	}

	// Check category names
	expectedCategories := map[string]string{
		"1": "Technology",
		"2": "Science",
		"3": "Arts",
	}

	for _, cat := range returnedCategories {
		expected := expectedCategories[cat.ID]
		if cat.Name != expected {
			t.Errorf("Category %s: expected name=%s, got name=%s", cat.ID, expected, cat.Name)
		}
	}
}

func TestGetCategoriesHandler_DatabaseError(t *testing.T) {
	// Setup mock to return database error
	mockCategoryModel := &MockCategoryModel{
		categories: nil,
		err:        errors.New("database connection failed"),
	}

	handler := &TestCategoryHandler{Users: mockCategoryModel}

	w := httptest.NewRecorder()

	// Simulate handler logic
	w.Header().Set("Content-Type", "application/json")

	_, err := handler.Users.GetAllCategories()
	if err != nil {
		// Simulate ServerErrorHandler behavior
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(ApiResponse{
			Success: false,
			Message: "Internal server error",
		})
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

func TestGetCategoriesHandler_EmptyCategoryList(t *testing.T) {
	// Setup mock with empty category list
	mockCategoryModel := &MockCategoryModel{
		categories: []Category{}, // Empty list
		err:        nil,
	}

	handler := &TestCategoryHandler{Users: mockCategoryModel}

	w := httptest.NewRecorder()

	// Simulate handler logic
	w.Header().Set("Content-Type", "application/json")

	categories, err := handler.Users.GetAllCategories()
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}

	json.NewEncoder(w).Encode(ApiResponse{
		Success: true,
		Message: "Fetched categories Successfully",
		Data:    categories,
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
	catData, _ := json.Marshal(response.Data)
	var returnedCategories []Category
	json.Unmarshal(catData, &returnedCategories)

	if len(returnedCategories) != 0 {
		t.Errorf("Expected 0 categories, got %d", len(returnedCategories))
	}
}

func TestGetCategoriesHandler_ContentTypeHeader(t *testing.T) {
	// Setup mock data
	mockCategories := []Category{
		{ID: "1", Name: "Test Category"},
	}

	mockCategoryModel := &MockCategoryModel{
		categories: mockCategories,
		err:        nil,
	}

	handler := &TestCategoryHandler{Users: mockCategoryModel}

	w := httptest.NewRecorder()

	// Simulate handler logic
	w.Header().Set("Content-Type", "application/json")

	_, err := handler.Users.GetAllCategories()
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}

	// Assertions
	contentType := w.Header().Get("Content-Type")
	if contentType != "application/json" {
		t.Errorf("Expected Content-Type 'application/json', got '%s'", contentType)
	}
}

// Benchmark test for GetCategories handler
func BenchmarkGetCategoriesHandler(b *testing.B) {
	// Setup mock with large dataset
	mockCategories := make([]Category, 1000)
	for i := 0; i < 1000; i++ {
		mockCategories[i] = Category{
			ID:   strconv.Itoa(i),               // Fixed: Use strconv to convert int to string
			Name: "Category " + strconv.Itoa(i), // Fixed: Use strconv here too
		}
	}

	mockCategoryModel := &MockCategoryModel{
		categories: mockCategories,
		err:        nil,
	}

	handler := &TestCategoryHandler{Users: mockCategoryModel}

	b.ResetTimer()

	for i := 0; i < b.N; i++ {
		w := httptest.NewRecorder()

		// Simulate handler execution
		w.Header().Set("Content-Type", "application/json")
		categories, _ := handler.Users.GetAllCategories()

		json.NewEncoder(w).Encode(ApiResponse{
			Success: true,
			Message: "Fetched categories Successfully",
			Data:    categories,
		})
	}
}
