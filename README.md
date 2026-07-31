# AgriWeather Guardian

Since you're using Lovable, don't give it a short prompt. Give it a Product Manager + Senior UI/UX Designer + Senior React Developer level prompt. The better the prompt, the better the generated app.

Here's a prompt you can paste directly into Lovable.

Lovable Master Prompt

Project Overview

Build a production-quality, responsive full-stack web application named AgriWeather Alert.

The application provides real-time weather forecasts and intelligent weather alerts specifically for farmers and home gardeners.

This is not a generic weather app. The application's primary goal is to analyze weather conditions, calculate weather risk using JavaScript algorithms, and provide actionable recommendations to protect crops and plants.

The design should be inspired by modern premium weather applications and follow the clean glassmorphism aesthetic shown in the provided design reference, while remaining an original implementation.

Technology Stack

Use only the following technologies:

Frontend

React.js (Vite)

JavaScript (ES6+)

Tailwind CSS

Framer Motion

Lucide React Icons

React Router

Backend

Supabase

PostgreSQL

Supabase Authentication

API

OpenWeatherMap API

Deployment

Vercel

Version Control

GitHub

State Management

Zustand

HTTP Client

Axios

Charts

Recharts

Notifications

React Hot Toast

Date Library

Day.js

Form Validation

React Hook Form

Zod

Design Requirements

The UI should feel like a premium Apple-quality application.

The design language should use:

• Glassmorphism

• Rounded cards

• Soft shadows

• Frosted glass

• Smooth gradients

• Floating elements

• Large typography

• Minimal icons

• Plenty of whitespace

Use animated weather backgrounds that change according to weather conditions.

Examples

Sunny

Blue sky

Golden sunlight

Rain

Dark blue gradient

Animated raindrops

Cloudy

Gray soft gradient

Night

Dark blue

Stars

Moon

Use Framer Motion throughout the application.

Every page transition should be animated.

Cards should slightly lift on hover.

Weather icons should animate.

Dashboard Layout

The Home Dashboard should contain

Hero Section

Current Temperature

Location

Current Time

Current Date

Animated Sun or Moon

Weather Condition

Animated SVG weather curve

User Avatar

Below that create a responsive grid of glass cards.

Cards include

Temperature

Humidity

Wind Speed

Cloud Cover

Pressure

Visibility

UV Index

Air Quality

Rain Probability

Next create a Smart Weather Alert card.

This card should display

Weather Risk Score

Risk Level

Reason

Recommendation

Color should change dynamically

Green

Yellow

Orange

Red

depending on severity.

Below this create

24-hour Forecast

7-Day Forecast

Weather Charts

Crop Recommendation Panel

Smart Weather Algorithms

Implement JavaScript utility functions.

Weather Risk Score

Calculate score based on

Temperature

Humidity

Wind Speed

Rain Probability

Storm

UV

Output

Low

Moderate

High

Critical

Recommendation Engine

Based on weather

Generate recommendations such as

Heavy Rain

"Cover seedlings."

Heat Wave

"Water crops early morning."

Frost

"Cover plants."

Strong Wind

"Secure lightweight crops."

Create reusable utility functions for these calculations.

User Authentication

Use Supabase Authentication.

Pages

Login

Signup

Forgot Password

Profile

Settings

Persist authentication.

Protect dashboard routes.

Database

Create proper Supabase schema.

Users Table

id

name

email

city

crop_type

created_at

Alert History Table

id

user_id

risk_score

weather_type

recommendation

created_at

Saved Locations Table

id

user_id

city

country

Weather History Table

id

user_id

temperature

humidity

wind_speed

condition

created_at

Features

Search any city

Auto-detect current location

Save favorite cities

Weather alerts

Weather history

Alert history

Multiple saved farms

Crop selection

Profile page

Dark Mode

Light Mode

Responsive Design

Pages

Landing Page

Authentication

Dashboard

Forecast

Alerts

Saved Locations

Profile

Settings

404 Page

Folder Structure

Organize using

components

pages

hooks

services

algorithms

context

utils

assets

styles

Component Architecture

Create reusable components.

WeatherHero

GlassCard

WeatherMetricCard

AlertCard

ForecastCard

ForecastSlider

WeatherChart

RecommendationCard

RiskMeter

BottomNavigation

Navbar

Footer

SearchBar

ProfileAvatar

LoadingSkeleton

WeatherAnimation

Animations

Background gradients animate slowly.

Sun rotates.

Clouds float.

Rain falls.

Cards fade and slide into view.

Charts animate.

Forecast cards animate on scroll.

Buttons have hover effects.

Responsive Requirements

Desktop

1440px

Tablet

768px

Mobile

390px

Use responsive layouts everywhere.

No horizontal scrolling.

Accessibility

Use semantic HTML.

Keyboard navigation.

ARIA labels.

Proper color contrast.

Focus states.

Performance

Lazy load pages.

Code splitting.

Image optimization.

Memoize expensive calculations.

Use React best practices.

Coding Standards

Use clean architecture.

Reusable components.

Reusable hooks.

Reusable utility functions.

No duplicate code.

Meaningful variable names.

Comment complex algorithms.

Follow ESLint best practices.

Deliverables

Generate

Complete React project

Supabase integration

Authentication

Responsive UI

Animations

Reusable components

Weather algorithms

Tailwind styling

Proper folder structure

Environment variable configuration

README

Deployment-ready code for Vercel

Additional Instructions

Do not use placeholder layouts. Build a polished, production-quality interface.

Follow the supplied PRD, SOP, design document, and tech stack as the source of truth.

Keep business logic separate from UI components.

Use environment variables for API keys and Supabase credentials.

Design the application with scalability in mind so future features like push notifications, AI crop recommendations, IoT sensor integration, and multilingual support can be added without major refactoring.

Ensure the final application is visually impressive, smooth, and suitable for a college major project and portfolio showcase.

Tip: Instead of pasting everything into one huge prompt, upload your PRD, Design Document, SOP, and Tech Stack Document to Lovable as project knowledge (if supported), then use the master prompt above. This gives Lovable both the high-level instructions and the detailed specifications, typically resulting in a more accurate implementation.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/97a5fdca-d5fd-4440-8c57-ca9e8fb5c097).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
