package main

import (
	"database/sql"
	"log"
	"net/http"

	"real-time-forum/backend/database"
	"real-time-forum/backend/handlers"
	"real-time-forum/backend/middleware"

	_ "github.com/mattn/go-sqlite3"
)

// App represents the main application structure
type App struct {
	Users *database.UserModel
}

func main() {
	// Initialize database connection
	db, err := sql.Open("sqlite3", "./forum.db")
	if err != nil {
		log.Fatalf("failed to open database: %v", err)
	}
	defer func() {
		if err := db.Close(); err != nil {
			log.Printf("error closing database: %v", err)
		}
	}()

	// Initialize application components with db
	app := &App{
		Users: &database.UserModel{DB: db},
	}

	// Initialize database tables
	app.Users.InitTables()

	// Insert default categories
	database.InsertCategories(db)

	// Setup HTTP server
	h := handlers.NewHandler(app.Users)
	forumApp := &middleware.App{
		Users:    app.Users,
		Handlers: h,
	}
	router := forumApp.RouteChecker(forumApp.Routes())

	log.Println("Server starting on http://localhost:8000")

	if err := http.ListenAndServe(":8000", router); err != nil {
		log.Fatalf("server failed: %v", err)
	}
}
