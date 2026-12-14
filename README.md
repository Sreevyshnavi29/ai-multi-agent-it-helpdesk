# Enterprise AI Multi-Agent IT Helpdesk

A Java 21 + Spring Boot starter that demonstrates a multi-agent workflow for employee IT support. An orchestrator coordinates specialist agents to classify an incident, retrieve relevant knowledge, recommend troubleshooting steps, and create a support ticket when self-service is insufficient.

> **Project status:** Initial runnable learning starter. The default workflow uses deterministic agents and a small sample knowledge base so it runs without paid API keys. It is structured for an optional LLM-backed agent integration in a later milestone. It does not connect to ServiceNow, Jira, Microsoft Teams, or real enterprise infrastructure.

## Architecture

```text
Employee
   |
   v
POST /api/helpdesk/requests
   |
   v
Helpdesk Orchestrator
   |---- Classification Agent
   |---- Knowledge Retrieval Agent
   |---- Troubleshooting Agent
   |
   +---- Resolved by self-service? ---> Return suggested steps
   |
   +---- Needs human support? -------> Ticket Management Service ---> H2 database
```

### Agents

- **ClassificationAgent** — maps the employee's description to an incident category and priority.
- **KnowledgeAgent** — retrieves matching guidance from the local knowledge base.
- **TroubleshootingAgent** — converts the retrieved article into ordered, actionable checks.
- **HelpdeskOrchestrator** — coordinates the agents and decides whether to create a ticket.
- **TicketService** — persists unresolved incidents and exposes ticket lookup.

## Technology stack

- Java 21
- Spring Boot 3.4.x, Spring Web, Spring Data JPA, Bean Validation
- H2 in-memory database (local development)
- Maven
- JUnit 5 / Spring Boot Test

## Run locally

Prerequisites: JDK 21 and Maven 3.9+.

```bash
git clone https://github.com/Sreevyshnavi29/ai-multi-agent-it-helpdesk.git
cd ai-multi-agent-it-helpdesk
mvn spring-boot:run
```

The API starts at `http://localhost:8080`. H2 console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:helpdeskdb`, username: `sa`, blank password).

## API

### Submit an IT issue

```bash
curl -X POST http://localhost:8080/api/helpdesk/requests \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "EMP-1001",
    "description": "I cannot connect to the company VPN from home"
  }'
```

The response includes the category, priority, suggested troubleshooting steps, resolution status, and (when required) a ticket ID.

### List tickets

```bash
curl http://localhost:8080/api/tickets
```

### Get a ticket

```bash
curl http://localhost:8080/api/tickets/1
```

## Example behaviour

For a VPN connectivity issue, the classification agent identifies the VPN category, the knowledge agent retrieves the VPN article, and the troubleshooting agent returns checks such as confirming internet access and reconnecting the VPN client. If the request contains an urgent/security-related signal or the user still needs help, the orchestrator creates a ticket for human support.

## Project structure

```text
src/
  main/
    java/com/vyshnavi/helpdesk/
      HelpdeskApplication.java
      agent/
      api/
      domain/
      service/
    resources/application.yml
  test/java/com/vyshnavi/helpdesk/
```

## Roadmap

1. Add unit and integration tests for each agent and orchestration path.
2. Replace keyword classification with an LLM-backed classifier using Spring AI.
3. Add embeddings and a vector store for semantic knowledge retrieval (RAG).
4. Add human-agent assignment, SLA tracking, comments, and audit history.
5. Integrate an external ticketing platform behind an adapter interface.
6. Add Docker, PostgreSQL, authentication, observability, and CI.

## Design notes

The agents are separate Spring components with focused responsibilities. The orchestration layer coordinates them; agents do not directly call one another. This keeps the workflow testable and makes it easier to replace individual implementations with LLM- or tool-backed versions.

## License

MIT — see [LICENSE](LICENSE).

## React frontend

The employee-facing React + Vite portal is in `frontend/`. It provides request submission, displays the backend's classification and troubleshooting response, and lists/searches/filters tickets.

### Run the full application

Start the Spring Boot backend in one terminal:

```bash
mvn spring-boot:run
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` calls to the backend at http://localhost:8080 during development.

Build the frontend for production with:

```bash
cd frontend
npm run build
```

The frontend currently consumes the existing deterministic Java workflow. Live LLM and RAG features remain future milestones.
