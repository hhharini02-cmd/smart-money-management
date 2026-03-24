# Smart Money Manager 💰

A modern, full-stack personal finance tracker built with **Next.js**, **Prisma**, **PostgreSQL (Neon)**, and **AI Financial Insights (Groq)**.

## 🚀 How to Run this Project Locally

Follow these steps to set up the project on your machine:

### 1. Prerequisites
- **Node.js** (v18 or higher) or **Bun** installed.
- A **PostgreSQL** database (e.g., [Neon.tech](https://neon.tech/)).
- A **Groq API Key** (for AI features) from [Groq Cloud](https://console.groq.com/).

### 2. Clone/Unzip the Project
Extract the folder and navigate to it in your terminal.

```bash
cd smart-money-manager
```

### 3. Install Dependencies
Using **npm**:
```bash
npm install
```
Or using **Bun** (recommended):
```bash
bun install
```

### 4. Set Up Environment Variables
Create a file named `.env` in the root directory and add the following keys:

```env
DATABASE_URL="your-postgresql-connection-string"
DIRECT_URL="your-postgresql-direct-connection-string"
JWT_SECRET="any-random-long-string-for-security"
GROQ_API_KEY="your-groq-api-key"
```
*(You can refer to `.env.example` for the template)*

### 5. Initialize the Database
Run these commands to sync the database schema and generate the Prisma client:

```bash
# Push the schema to your database
npx prisma db push

# Generate the Prisma Client
npx prisma generate
```

### 6. Run the Development Server
```bash
npm run dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the app!

## 🛠 Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS + Shadcn UI
- **Database**: PostgreSQL with Prisma ORM
- **AI**: Groq (Llama 3.3) for financial insights
- **State Management**: Zustand
- **Authentication**: Next-Auth (Custom JWT)
