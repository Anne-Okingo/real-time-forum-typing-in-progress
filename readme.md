# Real-Time Forum-Typing in Progress Application (SPA)

Welcome to the upgraded version of the classic forum! This project is a fully functional single-page web application (SPA) built with **Golang**, **JavaScript**, **SQLite**, **HTML**, and **CSS** — with **no frontend frameworks**. It includes real-time features like **private messaging**, **WebSocket communication**, dynamic content updates without full-page reloads and a real-time typing in progress indicator.

---

## Objectives

This project covers several key areas of full-stack web development:

- Registration and Login system
- Post creation and commenting
- Private real-time messaging between users
- Single Page Application architecture with JavaScript handling all view transitions
- Deep integration with WebSockets for real-time communication

---

## Tech Stack

| Layer         | Technology   | Description                                 |
|---------------|--------------|---------------------------------------------|
| Database      | SQLite       | Stores user data, posts, messages, etc.     |
| Backend       | Golang       | Handles routing, sessions, and WebSockets   |
| Frontend Logic| JavaScript   | Manages all frontend events and UI updates  |
| Markup        | HTML         | Single HTML file organizes UI structure     |
| Styling       | CSS          | Custom styling for UI                       |

---

## Registration & Login

- Users register with:
  - Nickname
  - Age
  - Gender
  - First & Last Name
  - Email
  - Password
- Users can log in using either:
  - Nickname + Password
  - Email + Password
- Logout is accessible from any page

---

## Posts and Comments

- Users can create posts with categories
- Posts are displayed in a feed-style view
- Clicking a post shows comments
- Users can comment on any post

---

## Private Messaging

Real-time, WebSocket-powered chat system with:

- **User list panel**:
  - Shows online/offline users
  - Sorted by last message or alphabetically (if no chat exists)

- **Chat window**:
  - Displays last 10 messages
  - Loads older messages on scroll (debounced)
  - Each message shows:
    - Timestamp
    - Sender’s nickname

- **Typing indicators (new)**:

  - Shows animated dots (...)  with the word typing when recipient is typing

  - Displays the typing user's name

  - Automatically hides when typing stops or message is sent

- **Real-time updates**:
  - New messages appear instantly without page refresh
  - Typing status syncs via WebSockets

---

## Allowed Packages

You may only use:

- Standard Go packages
- [`gorilla/websocket`](https://github.com/gorilla/websocket)
- [`mattn/go-sqlite3`](https://github.com/mattn/go-sqlite3)
- [`bcrypt`](https://pkg.go.dev/golang.org/x/crypto/bcrypt)
- [`gofrs/uuid`](https://github.com/gofrs/uuid) or [`google/uuid`](https://github.com/google/uuid)

 No frontend frameworks or libraries (e.g., React, Vue, Angular)

---

## Learning points

- Core web technologies: **HTML, CSS, JS, HTTP, DOM**
- Backend concepts: **Goroutines, Channels, Sessions, Cookies**
- Real-time communication with **WebSockets**
- SPA architecture: **JavaScript-driven navigation**
- SQL: **Queries, data modeling, performance**

---

## Getting Started

```bash
# Clone the repository
git clone https://learn.zone01kisumu.ke/git/coketch/real-time-forum-typing-in-progress.git
cd real_time_forum-typing-in-progress

# Start the Go backend server 
go run ./backend
```
or

## run the make file

```bash
make
```

## License

- [MIT License](LICENSE) 

## Contributors

- [Anne-Okingo](https://github.com/Anne-Okingo)
- [Cynthia Oketch](https://github.com/CynthiaOketch) 


