# TaskFlow – Distributed Job Scheduling & Workflow Automation Platform

TaskFlow is a full-stack distributed job scheduling platform designed to automate, schedule, execute and monitor background tasks across multiple worker instances.

The project demonstrates real-world software engineering concepts, including concurrent processing, distributed job coordination, automatic retries, fault tolerance, secure authentication and execution monitoring.

## Features

- Scheduled background job execution
- Priority-based job processing
- Distributed worker architecture
- Multithreading and asynchronous processing
- Atomic job claiming to prevent simultaneous duplicate claims
- Automatic retries with exponential backoff
- Timeout-based worker crash recovery
- Job execution history and worker tracking
- JWT-based authentication
- BCrypt password hashing
- Interactive analytics dashboard
- Job search, filtering and pagination
- Responsive React user interface

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Java 21, Spring Boot |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| Security | Spring Security, JWT, BCrypt |
| Concurrency | Java Executor, Thread Pool |
| API Testing | Postman |
| Data Visualization | Recharts |
| Build Tools | Maven, npm |

## System Architecture

```mermaid
flowchart TD
    A[React Dashboard] --> B[Spring Boot REST API]
    B --> C[JWT Authentication]
    C --> D[(MySQL Database)]
    D <--> E[Worker 8081]
    D <--> F[Worker 8082]
    E --> G[Execution History]
    F --> G
    G --> D
    H[Recovery Scheduler] <--> D
```

## Job Execution Lifecycle

```mermaid
flowchart TD
    A[PENDING] --> B[RUNNING]
    B --> C[COMPLETED]
    B --> D{Execution failed?}
    D -->|Retries available| E[Retry with backoff]
    E --> A
    D -->|Retries exhausted| F[FAILED]
    B -->|Execution timeout| D
```

## Screenshots

### Login

![Login](docs/screenshots/login.png)

### Registration

![Registration](docs/screenshots/register.png)

### Analytics Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Job Management

![Jobs](docs/screenshots/jobs.png)

### Create Job

![Create Job](docs/screenshots/create-job.png)

### Execution History

![Execution History](docs/screenshots/execution-history.png)

### Distributed Worker Processing

![Distributed Workers](docs/screenshots/distributed-workers.png)

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── src/main/java/TaskFlow/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── enums/
│   │   ├── repository/
│   │   ├── scheduler/
│   │   ├── security/
│   │   ├── service/
│   │   ├── util/
│   │   └── worker/
│   └── pom.xml
├── frontend/
│   ├── src/
│   └── package.json
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Java 21
- Node.js and npm
- MySQL Server
- Git

### Clone the Repository

```bash
git clone https://github.com/Dhanush47-cloud/TaskFlow.git
cd TaskFlow
```

### Database Setup

Create the MySQL database:

```sql
CREATE DATABASE taskflow_db;
```

The application is configured to use MySQL on port 3307. Update the datasource configuration if your local MySQL installation uses a different port.

### Start the Backend

Open PowerShell:

```powershell
cd backend
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
$env:JWT_SECRET="YOUR_SECURE_JWT_SECRET"
.\mvnw.cmd spring-boot:run
```

Backend URL: http://localhost:8081

### Start a Second Worker

Open another PowerShell terminal inside the backend directory.

```powershell
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
$env:JWT_SECRET="YOUR_SECURE_JWT_SECRET"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.arguments=--server.port=8082"
```

Use the same secure JWT secret for both instances.

### Start the Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Application health |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Authenticate user |
| POST | /api/jobs | Create job |
| GET | /api/jobs | Retrieve jobs |
| GET | /api/executions | Retrieve execution history |
| GET | /api/executions/job/{jobId} | Retrieve job execution history |
| GET | /api/executions/worker/{workerId} | Retrieve worker history |
| GET | /api/dashboard/stats | Dashboard statistics |

Protected endpoints require a valid JWT bearer token.

## Real-World Use Cases

- Automated report generation
- Scheduled email notifications
- Background data processing
- Inventory processing
- Batch job management
- Enterprise workflow automation

## Engineering Concepts Demonstrated

- Object-oriented programming
- Layered backend architecture
- RESTful API design
- Database transactions
- Concurrency and thread management
- Distributed job coordination
- Race condition prevention
- Retry and recovery strategies
- Stateless authentication
- Full-stack application development

## Current Scope and Limitations

TaskFlow is a working portfolio prototype. Business job handlers currently simulate task execution. Timeout-based recovery is implemented, while final cross-worker crash failover validation remains pending. Authenticated users currently operate within a shared job workspace.

## Future Enhancements

- Real email and report generation integrations
- Per-user job ownership and role-based authorization
- Recurring jobs using cron expressions
- Worker heartbeat monitoring
- Idempotent task execution
- Redis or RabbitMQ integration
- Cloud deployment
- CI/CD pipelines

## Author

**Dhanush Bangera**

Computer Science Engineering Student | Aspiring Software Development Engineer

GitHub: https://github.com/Dhanush47-cloud