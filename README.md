# Ednova - Peer-to-Peer Skill Swap Platform

## Overview
Ednova is a peer-to-peer skill swap platform that enables users to teach and learn skills through virtual sessions. The platform connects teachers and students, facilitating knowledge exchange through video conferencing.

## Features
- User Authentication (Teachers & Students)
- Teacher Skill Assessment
- Video Conferencing Integration (Jitsi Meet)
- Session Scheduling
- Notes Sharing
- Ratings & Feedback System

## Tech Stack
- Frontend: React with TypeScript
- UI Framework: Material-UI
- Backend: Supabase
- Video Conferencing: Jitsi Meet
- Form Management: Formik with Yup
- Routing: React Router

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)

### Installation
1. Clone the repository
```bash
git clone [repository-url]
cd ednova-app
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure
```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── hooks/         # Custom React hooks
├── utils/         # Utility functions
├── contexts/      # React contexts
├── assets/        # Static assets
├── lib/           # Third-party library configurations
└── types/         # TypeScript type definitions
```

## Environment Variables
Create a `.env` file in the root directory with the following variables:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Contributing
1. Create a new branch for your feature
2. Make your changes
3. Submit a pull request

## License
[MIT License](LICENSE) 