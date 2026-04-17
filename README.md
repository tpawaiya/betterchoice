# BetterChoice

A full-stack food habit tracker that helps students manage their eating habits and save money by tracking daily meals, monitoring weekly spending, and suggesting budget-friendly recipes.

## Problem It Solves

Students often overspend on food by ordering out instead of cooking. BetterChoice helps track this pattern, visualize spending, and suggest affordable meals to cook at home.

## Features

- User authentication with JWT
- Daily meal logging (cooked vs ordered)
- Weekly spending summary and budget tracking
- Cook consistency score
- Budget-based meal suggestions via Spoonacular API

## Tech Stack

**Backend:** Node.js, Express.js, PostgreSQL (Supabase), JWT, bcrypt

**Frontend:** React, TypeScript, Axios, React Router

**Database:** PostgreSQL hosted on Supabase

## API Endpoints

- POST /api/auth/register
- POST /api/auth/login
- POST /api/logs
- GET /api/logs
- GET /api/logs/summary
- GET /api/meals/suggestions

## Setup

```bash
# Backend
cd backend
npm install
node src/index.js

# Frontend
cd frontend
npm install
npm run dev
``
eof
