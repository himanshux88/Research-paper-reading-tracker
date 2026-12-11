# ResearchOS - Research Paper Tracker

ResearchOS is a premium, high-performance web application designed for academics and researchers to track, manage, and analyze their research papers. Built with Next.js 15, Prisma, and Tailwind CSS.

## ✨ Features

- **Paper Library**: Add and manage research papers with detailed metadata (Title, Authors, Domain, Citations, Impact Score, etc.).
- **Smart Filtering**: Multi-select filters for Reading Stage, Domain, and Impact Score.
- **Advanced Analytics**: 
    - **Completion Progress**: Visual progress ring of your reading journey.
    - **Reading Pipeline**: Funnel chart showing the progression from discovery to completion.
    - **Domain Distribution**: Stacked bar charts showing research focus.
    - **Impact Map**: Scatter plot correlating citations with scholarly impact.
- **Micro-interactions**: Smooth transitions powered by Framer Motion and Three.js-inspired aesthetics.
- **Responsive Design**: Mobile-first, glassmorphism-inspired UI that works on all devices.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL (or use the included Prisma Local Dev server)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables in `.env` (copy from `.env.example` if available)
4. Synchronize the database:
   ```bash
   npx prisma dev
   # In another terminal:
   npx prisma db push
   ```

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🛠 Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Database**: [PostgreSQL](https://www.postgresql.org/) with [Prisma ORM](https://www.prisma.io/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) & [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Validation**: [Zod](https://zod.dev/)

## 📄 License

This project is licensed under the MIT License.
