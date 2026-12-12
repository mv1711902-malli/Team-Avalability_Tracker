🚀 Team Availability Tracker
📌 Project Overview
Team Availability Tracker is a modern, responsive web application designed to manage and monitor team members' availability in real time.
The application allows administrators to view team members, update their availability status, add new members, and manage team information through an interactive dashboard.
It uses Firebase Firestore to store team information and synchronize availability changes.
✨ Features

📊 Modern Dashboard
👥 Team Member Management
🟢 Available / 🔴 Busy Status
🔄 Interactive ON/OFF Toggle Switches
⚡ Real-Time Firebase Synchronization
➕ Add New Team Members
🗑️ Delete Team Members
🔍 Search Team Members
📈 Automatic Availability Statistics
💾 Firebase Cloud Database
📱 Responsive Design
🔔 Status Update Notifications

🛠️ Technologies Used
Frontend

HTML5
CSS3
JavaScript (ES6 Modules)

Database

Firebase Firestore

Development Tools

Visual Studio Code
Git
GitHub
Live Server

📂 Project Structure
Team-Availability-Tracker/
│
├── index.html
├── style.css
├── firebase-config.js
├── script.js
└── README.md

⚙️ Installation and Setup
Step 1: Clone the Repository
git clone YOUR_GITHUB_REPOSITORY_URL

Step 2: Open in VS Code
cd Team-Availability-Tracker
code .

Step 3: Configure Firebase

Visit Firebase Console.
Create a new Firebase project.
Register a Web Application.
Enable Cloud Firestore.
Copy your Firebase configuration.
Paste the configuration into firebase-config.js.

Step 4: Run the Application

Install the Live Server extension in VS Code.
Open index.html.
Right-click and select Open with Live Server.
The application will open in your browser.

🗄️ Database Structure
Collection: teamMembers



Field
Data Type
Description




name
String
Member name


role
String
Job designation


available
Boolean
Availability status


createdAt
Timestamp
Creation time


updatedAt
Timestamp
Last update time



Availability Logic
available: true

Member is Available.
available: false

Member is Busy.
🔄 Application Workflow

Administrator opens the dashboard.
Firebase retrieves team member information.
Team members appear in the dashboard.
Administrator changes an availability toggle.
JavaScript updates the Boolean value in Firestore.
Firebase synchronizes the updated information.
Dashboard statistics automatically refresh.

🎯 Project Objective
The main objective is to simplify team management by providing a centralized platform to monitor availability, improve coordination, and make team status information accessible.
🔮 Future Enhancements

User Authentication and Admin Login
Individual Employee Accounts
Role-Based Access Control
Team Activity History
Email Notifications
Employee Profile Management
Advanced Analytics
Availability Scheduling

👨‍💻 Author
**Veeramreddy Nagamallikarjuna**
📜 License
This project is developed for educational and learning purposes.

⭐ If you find this project useful, consider giving the repository a star!
Team Availability Tracker – Manage Your Team Smarter.
