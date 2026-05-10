# 🗺️ Map the Territory - NT 4WD Track Discovery

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Version](https://img.shields.io/badge/Version-1.0--prototype-success)
![Vanilla JS](https://img.shields.io/badge/Tech-Vanilla%20JS-F7DF1E?logo=javascript&logoColor=black)
![Leaflet](https://img.shields.io/badge/Map-Leaflet.js-199900?logo=leaflet&logoColor=white)

## 📌 Overview
**Map the Territory** is an advanced Digital User Interface (UI) prototype designed for the identification, mapping, and verification of undocumented 4WD off-road tracks in the Northern Territory (NT), Australia. It was developed as the final project for **PRT581 (Principles of Software Systems)**.

The system simulates an AI-driven image processing engine that analyzes satellite imagery to discover safe, navigable routes, bypassing severe geographical obstacles like deep rivers or steep mountains.

## ✨ Key Features
- **Interactive Satellite Mapping:** High-resolution Google Maps Hybrid tiles integrated via `Leaflet.js`.
- **AI Path Extraction Simulation:** A dynamic pathfinding algorithm that calculates realistic U-shape detours around natural barriers.
- **High-Visibility GIS Rendering:** Utilizes a professional double-layer rendering technique (Thick white border + Neon Magenta core) ensuring maximum visibility across complex satellite backgrounds.
- **Dynamic Track Database:** A seamless "Save to Database" workflow that transitions temporary extracted tracks into a verified, permanent dashboard state.
- **Modern UI/UX:** Built with sleek 'Glassmorphism' panels, responsive Flexbox layouts, and critical safety disclaimers.

## 🛠️ Technology Stack & Architecture
This project is designed around a **Service-Oriented Architecture (SOA)** utilizing the **Model-View-Controller (MVC)** pattern.

**Frontend (Presentation Layer - Current Repository)**
- HTML5, CSS3 (Glassmorphism), Vanilla JavaScript (ES6+)
- **Mapping:** Leaflet.js (v1.9.4) with Google Maps Hybrid Tiles
- **Typography & Icons:** Google Fonts ('Outfit'), SVG Feather Icons

**Backend & Data Layer (Application & Model Layers)**
- **API Routing:** Node.js, Express.js
- **Database:** PostgreSQL with PostGIS extension for spatial data storage

**AI Microservice (Processing Layer)**
- **Image Processing & ML:** Python, OpenCV, TensorFlow (Convolutional Neural Networks for edge detection)

## 🚀 How to Run Locally
Since this is a Client-Side Rendered (CSR) prototype, running it locally is incredibly simple. No Node.js backend or package installation is required.

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/Map-the-Territory.git
   ```
2. Navigate to the project directory:
   ```bash
   cd Map-the-Territory
   ```
3. Open the `index.html` file directly in any modern web browser (e.g., Google Chrome, Firefox, Safari).

## 👥 Contributors
- **SHIJIAN ZHU** - Project Manager & Frontend Architect
- **JEFFREY CHUA** - Lead Data Scientist & AI Engineer
- **JEREMY LENOX CHEN** - Backend Developer & Systems Architect
- **CHENG LU** - Quality Assurance & Security Analyst

---
*Disclaimer: This is an academic prototype. The AI extraction routing is simulated. Do not use this software for actual navigation in the Australian Outback without verified physical maps and emergency beacons.*
