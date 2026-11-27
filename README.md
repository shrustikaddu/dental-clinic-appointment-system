
# Dental Clinic Appointment System

A modern, responsive appointment booking website for Dr. Roopa Shahapur's Multispeciality Dental Clinic.

## Features

- Modern and responsive user interface
- Dental services and clinic information
- Online appointment booking
- Appointment date and time selection
- Contact and inquiry form
- WhatsApp and Google Maps integration
- Admin login and dashboard
- Appointment confirmation and management
- Appointment search and filtering
- Supabase database integration
- Row Level Security (RLS)

## Technologies Used

- React
- TypeScript
- Vite
- Tailwind CSS
- Supabase
- HTML and CSS

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/shrustikaddu/dental-clinic-appointment-system.git
   ```

2. Open the project folder:

   ```bash
   cd dental-clinic-appointment-system
   ```

3. Install dependencies:

   ```bash
   npm install --legacy-peer-deps
   ```

4. Configure your environment variables in `.env.local`:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

## Database Setup

Run the SQL script in `supabase/schema.sql` using the Supabase SQL Editor.

## Security

- Environment files are excluded from Git.
- Supabase Row Level Security protects database records.
- Never expose Supabase service-role keys in frontend code.

## Project

Dental Clinic Appointment System

Developed as a web application project.
