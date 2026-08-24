# Full-Stack Task Management System

# Full-Stack Task Management System

* **Live Frontend:** [View Live App](https://smart-interviews-assignment-task-ma.vercel.app/auth)
* **Live Backend API:** [View Backend API](https://smart-interviews-assignment-task.onrender.com)


A full-stack Task Tracker Web App built for the Smart Interviews assignment. It allows users to securely create, manage, and track tasks with a built-in analytics dashboard, sorting, filtering, and server-side pagination.

## 🚀 Tech Stack
* **Frontend:** React.js (Vite), React Router
* **Backend:** Node.js, Express.js
* **Database:** MongoDB (Atlas), Mongoose
* **Authentication:** JWT (JSON Web Tokens)

## 🧠 Design Decisions
* **Component-Based UI:** Built with React hooks (`useState`, `useEffect`) for efficient state management and dynamic UI updates without page reloads.
* **Stateless Authentication:** Used JWT for secure, scalable authentication. The token is safely stored in `localStorage` and attached to API requests via Axios headers.
* **RESTful API Architecture:** Structured the Express backend with a clear separation of concerns (Routes, Controllers, Middleware, Models) for maintainability and clean code.
* **Server-Side Pagination & Sorting:** Implemented `skip` and `limit` in MongoDB queries to ensure the application remains highly performant and responsive, even if the database grows to thousands of tasks.
* **Dark Mode Implementation:** Added a custom Dark/Light mode toggle that saves the user's UI preference to `localStorage` for enhanced accessibility and User Experience (UX).
* **Real-time Analytics:** Designed a custom analytics endpoint that calculates task completion percentages and totals dynamically based on the user's specific dataset.

## 🛠️ Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the backend directory: 
   `cd task-manager-backend`
2. Install the necessary dependencies: 
   `npm install`
3. Create a `.env` file in the root of the backend folder and add your environment variables:
   ```text
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_jwt_key
4. Start the backend development server: 
   `npm run dev`

### 2. Frontend Setup
1. Open a new, separate terminal and navigate to the frontend directory: 
   `cd task-manager-frontend`
2. Install the necessary dependencies: 
   `npm install`
3. Start the Vite development server: 
   `npm run dev`
4. Open `http://localhost:5173` in your web browser.

## 📡 API Endpoints

### Authentication
* `POST /api/auth/signup` - Register a new user
* `POST /api/auth/login` - Authenticate user & receive JWT

### Tasks (Requires Bearer Token)
* `GET /api/tasks` - Get tasks (Supports query params: `page`, `limit`, `search`, `status`, `priority`, `sortBy`, `sortOrder`)
* `GET /api/tasks/analytics` - Get total, pending, and completed task counts alongside completion percentage
* `POST /api/tasks` - Create a new task
* `PUT /api/tasks/:id` - Update an existing task's status
* `DELETE /api/tasks/:id` - Delete a specific 


## 📥 Clone This Repository

If you want to run this project locally on your machine, follow these steps:

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Addakula-Raju/smart-interviews-assignment-task-management.git](https://github.com/Addakula-Raju/smart-interviews-assignment-task-management.git)
