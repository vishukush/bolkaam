# BolKaam – Voice-First Billing Assistant

### Your Voice-First Digital Khata for Small Businesses

BolKaam is a voice-first billing and payment reminder assistant designed for small business owners, local service providers, and workers.

It helps users create customer bills, track payments, check pending dues, and manage payment reminders using simple voice or text commands.

## Features

- **Voice-Based Billing:** Create bills using natural Hindi/Hinglish commands.
- **Customer Management:** Maintain customer details and billing records.
- **Payment Tracking:** Record received payments and update pending balances.
- **Pending Dues:** Check how much money customers still owe.
- **Payment Reminders:** Simulate payment reminder messages.
- **Custom Templates:** Create billing templates according to business needs.
- **Demo Data:** Explore the application with sample customer records.
- **Undo Support:** Go back to the previous action.

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Web Speech API
- Docker
- Docker Compose

## Getting Started

### Option 1: Run with Docker (Recommended)

Make sure Docker Desktop is installed and running.

Clone the repository:

```bash
git clone https://github.com/vishukush/bolkaam.git
```

Open the project folder:

```bash
cd bolkaam
```

Build and start the application:

```bash
docker compose up --build
```

Open your browser:

```text
http://localhost:5173
```

### Option 2: Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown in your terminal.

## Example Voice Commands

- "Ramesh ka 500 rupaye ka bill banao."
- "Sharma ji ne 100 rupaye diye."
- "Kiska kitna baaki hai?"
- "Wapas jao."

## Demo Mode

BolKaam includes sample customer records to help users explore its billing and payment features.

Payment reminder messages are simulated in this prototype. The application does not send real SMS messages.

No API key is required to run the basic demo.

## Project Status

BolKaam is currently a working prototype developed for a hackathon.

## Repository

https://github.com/vishukush/bolkaam

---

**Built with the aim of making everyday business record-keeping simpler for local workers and small businesses.**
