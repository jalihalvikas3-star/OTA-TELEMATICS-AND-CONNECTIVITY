OTA Telematics and Connectivity

1. Project Overview

OTA Telematics and Connectivity is a web-based simulator that demonstrates the Over-the-Air (OTA) firmware update process in Software-Defined Vehicles (SDVs).

The application simulates remote firmware updates without requiring a physical connection to the vehicle. It demonstrates firmware downloading, checksum verification, installation progress, update status monitoring, and event logging.

It also simulates different failure scenarios to demonstrate how an OTA system handles update errors.

2. Objectives

- To simulate remote firmware updates for vehicles.
- To verify firmware integrity using SHA-256 checksum verification.
- To monitor firmware download and installation progress.
- To simulate different OTA update failure scenarios.
- To maintain records of OTA activities and events.
- To demonstrate rollback functionality during update failures.

3. Technologies Used

Frontend

- React: ^19.2.8
- React DOM: ^19.2.8
- Vite: ^8.3.0
- ESLint: ^10.10.0
- @vitejs/plugin-react: ^6.1.1

Backend

- Python
- FastAPI

Database

- SQLite

Other

- JavaScript
- HTML
- CSS
- SHA-256 for firmware integrity verification

4. Main Features

Vehicle Management

- Displays vehicle information.
- Shows the current firmware version.
- Displays vehicle connectivity and update status.

OTA Firmware Updates

- Simulates remote firmware downloading.
- Displays firmware update progress.
- Verifies firmware integrity using SHA-256.
- Simulates firmware installation.
- Displays update status.

Failure Simulation

The application supports simulation of different OTA failure scenarios, including:

- Network failure.
- Low battery.
- Insufficient storage.
- Checksum mismatch.
- Firmware compatibility issues.
- Installation failure.

Rollback

- Simulates rollback functionality when an update fails.
- Demonstrates recovery from unsuccessful firmware updates.

Event Logs

- Records OTA update activities.
- Displays update events and their statuses.
- Maintains event history.

OTA Analytics

- Displays information related to OTA update activities.
- Provides an overview of update operations.

5. Project Structure

OTA-Telematics-and-Connectivity/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   └── index.html
│
├── backend/
│   └── main.py
│
└── README.md

6. Installation and Execution

Prerequisites

- Python 3
- Node.js and npm
- Visual Studio Code

Step 1: Download the Project

Download or clone the project repository and extract the project folder.

Step 2: Backend Setup

Open a terminal and navigate to the backend directory:

cd backend

Install the required packages:

pip install fastapi uvicorn

Start the backend server:

uvicorn main:app --reload

The backend server runs at:

http://127.0.0.1:8000

Step 3: Frontend Setup

Open another terminal and navigate to the frontend directory:

cd frontend

Install frontend dependencies:

npm install

Start the frontend development server:

npm run dev

Step 4: Open the Application

Open the local URL displayed in the frontend terminal, usually:

http://localhost:5173

Keep both the frontend and backend servers running while using the application.

7. Sample Data

The simulator uses sample vehicle information.

Parameter| Sample Value
Vehicle ID| CAR-001
Firmware Version| v1.1.0
Checksum Algorithm| SHA-256
Update Type| Over-the-Air

8. Expected Output

After starting the application, users can:

1. View vehicle information and firmware details.
2. Initiate an OTA firmware update.
3. Monitor download and installation progress.
4. View checksum verification results.
5. Simulate different update failure scenarios.
6. Perform simulated rollback operations.
7. View OTA event logs.
8. View OTA analytics.

9. Project Scope

This project is a software-based simulation of the OTA firmware update process in Software-Defined Vehicles.

It demonstrates the basic workflow of remote firmware updates, integrity verification, failure handling, rollback, and event monitoring.

The project does not require physical vehicle hardware.

10. Conclusion

The OTA Telematics and Connectivity simulator demonstrates how firmware updates can be managed remotely in Software-Defined Vehicles.

It provides a practical understanding of firmware integrity verification, update monitoring, failure handling, and rollback mechanisms through a web-based application.
# OTA-TELEMATICS-AND-CONNECTIVITY
