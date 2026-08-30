# Secure EVM Biometric Simulation

A browser-based **electronic voting machine (EVM) simulation** demonstrating a multi-step identity and biometric verification flow. The project was developed as an academic prototype and is intended for demonstration only.

## Features

- Five-step verification flow: DigiLocker simulation → ID verification → face verification → video-based iris/eye-movement scan → voting
- Browser camera access through WebRTC
- Face/iris interaction using MediaPipe Face Mesh
- Video capture using the MediaRecorder API
- Random four-direction eye-movement sequence generation
- Simulated verification feedback and voting confirmation
- Responsive HTML/CSS interface

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6+)
- MediaPipe Face Mesh
- WebRTC / MediaDevices API
- MediaRecorder API
- Font Awesome

## Project Structure

```text
EVM_Biometric_GitHub_Project/
├── index.html
├── style.css
├── script.js
├── mediapipe-handler.js
├── README.md
└── .gitignore
```

## Running Locally

Camera APIs generally require a secure context such as `localhost`. From the project directory run:

```bash
python -m http.server 8000
```

Open `http://localhost:8000` in a browser and allow camera access when prompted.

## Important Scope Note

This repository contains the code extracted from the project report. The report describes a larger Node.js/Express/MySQL architecture, but the corresponding backend source files are not present in the uploaded report. Therefore, this repository should be described as a **frontend/browser-based simulation**, not as a production voting system or a live integration with Aadhaar/DigiLocker.

The identity records in the demo are placeholder data. No real government identity service is accessed by this code.

## Security / Privacy

Do not add real Aadhaar numbers, OTPs, government documents, API keys, passwords, database credentials, or biometric data to this repository.

## Academic Project

**Project:** Electronic Voting Machine with Iris-Shift Gesture Authentication System

The accompanying report describes the intended authentication concept and system architecture, including behavioral eye-movement authentication and a multi-factor verification workflow.
