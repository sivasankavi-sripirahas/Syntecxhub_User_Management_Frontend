# User Management System – Frontend

A responsive and user-friendly **User Management System** frontend built using **React.js and Vite**. This application provides an intuitive dashboard for administrators and users to manage user accounts with role-based access control and secure authentication.

## Project Repositories

### Frontend Repository
[Syntecxhub User Management System – Frontend](https://github.com/sivasankavi-sripirahas/Syntecxhub_User_Management_Frontend)

### Backend Repository
[Syntecxhub User Management System – Backend](https://github.com/sivasankavi-sripirahas/Syntecxhub_User_Management_System)

## Features

- User Login
- User Registration
- Admin Dashboard
- User Dashboard
- View All Users
- Add New Users (Admin only)
- Update User Details
- Delete Users (Admin only)
- Search Users
- User Statistics
- Role-Based Access Control
- JWT Authentication
- Responsive User Interface
- Logout Functionality

## Technologies Used

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios / Fetch API
- Font Awesome

## Backend Integration

This frontend communicates with the **User Management System REST API** built using Node.js, Express.js, and MongoDB.

### Backend API URL

For local development:

`http://localhost:5000/api/users`

Make sure the backend server and MongoDB are running before using the frontend application.

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sivasankavi-sripirahas/Syntecxhub_User_Management_Frontend.git
```

### 2. Navigate to the Project Folder

```bash
cd Syntecxhub_User_Management_Frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Application

Open the following URL in your browser:

`http://localhost:5173`

## Backend Setup

The frontend requires the backend API to be running.

Follow these steps:

1. Clone the backend repository.
2. Install the backend dependencies using `npm install`.
3. Configure the backend `.env` file.
4. Make sure MongoDB is running.
5. Start the backend server using `npm run dev`.

### Backend Repository

[View Backend Source Code](https://github.com/sivasankavi-sripirahas/Syntecxhub_User_Management_System)

## Project Structure

```text
Syntecxhub_User_Management_Frontend/
│
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

*Note: This is a general project structure. Adjust the folder names if they differ from your actual project.*

## Internship Project

Developed as part of the **Syntecxhub Web Development Internship**.

This project demonstrates practical experience in building responsive React applications, integrating REST APIs, implementing authentication, and creating role-based user management dashboards.

---

**Developed using React.js, Vite, JavaScript, and CSS3.**