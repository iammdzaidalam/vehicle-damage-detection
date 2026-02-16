# Vehicle Damage Detection AI 🚗🔍

A powerful, AI-driven system for automated vehicle damage assessment. This project uses computer vision to detect, classify, and assess car damage from images or live camera feeds, providing instant feedback on severity and repair type.

## 🌟 Key Features

*   **Real-time Detection**: Identifies scratches, dents, cracks, broken parts, and shattered glass.
*   **Severity Analysis**: Automatically classifies damage as **Low**, **Medium**, **High**, or **Critical**.
*   **Damage Assessment**: Distinguishes between **Cosmetic** (surface level) and **Functional** (structural) damage.
*   **Live Camera Support**: Capture images directly from your device's camera.
*   **Modern UI**: A sleek, responsive interface built with Next.js and Glassmorphism design.

---

## 🛠️ Technology Stack

### **Frontend (User Interface)**
*   **Framework**: [Next.js 14](https://nextjs.org/) (React)
*   **Language**: TypeScript
*   **Styling**: Vanilla CSS Modules (Glassmorphism aesthetics)
*   **Icons**: Lucide React
*   **Features**: Drag-and-drop upload, Live Camera, Bounding Box Visualization

### **Backend (API & Logic)**
*   **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
*   **Model Serving**: Ultralytics YOLOv8
*   **Data Validation**: Pydantic
*   **Image Processing**: PIL (Python Imaging Library)

### **Machine Learning (The Brain)**
*   **Model**: YOLOv8 (You Only Look Once) - Fine-tuned for car damage.
*   **Classes**:
    1.  `scratch` (Cosmetic, Low Severity)
    2.  `dent` (Cosmetic, Medium Severity)
    3.  `crack` (Functional, High Severity)
    4.  `broken_part` (Functional, High Severity)
    5.  `shattered_glass` (Functional, Critical Severity)

---

## 🚀 Getting Started

### Prerequisites
*   **Python 3.10+**
*   **Node.js 18+**

### 1. Setup & Run Backend

The backend handles the AI inference.

1.  Navigate to the project root.
2.  Run the setup script (Windows):
    ```bash
    run_backend.bat
    ```
    *This script automatically checks for the model file, installs Python dependencies (`fastapi`, `uvicorn`, `ultralytics`), and starts the server on port 8000.*

### 2. Setup & Run Frontend

The frontend provides the web interface.

1.  Open a new terminal.
2.  Run the frontend launch script (Windows):
    ```bash
    run_frontend.bat
    ```
    *This script installs Node.js modules and starts the Next.js development server on port 3000.*

---

## 📖 How It Works

1.  **Upload or Capture**: The user uploads an image or takes a photo using the "Use Camera" feature.
2.  **API Request**: The frontend sends the image to `POST http://127.0.0.1:8000/predict`.
3.  **Inference**:
    *   The backend loads the **YOLOv8 model** (loaded once as a Singleton for speed).
    *   The model analyzes the image and returns bounding boxes for detected damage.
4.  **Logic Processing**:
    *   The backend maps each detection class to a **Severity** and **Damage Type**.
    *   *Example*: A `dent` is mapped to "Medium Severity" and "Cosmetic".
5.  **Visualization**:
    *   The frontend receives the JSON response.
    *   It draws **red bounding boxes** over the damaged areas.
    *   It generates a **Damage Assessment Report** with severity badges.

---

## 📂 Project Structure

```
HCC-ai/
├── backend/                # Python FastAPI Backend
│   ├── models/             # Contains trained.pt (YOLO model)
│   ├── main.py             # API Endpoints & Logic
│   ├── model.py            # Model Loader & Inference
│   ├── schemas.py          # Pydantic Data Models
│   └── requirements.txt    # Python Dependencies
├── frontend/               # Next.js TypeScript Frontend
│   ├── app/                # App Router Pages
│   ├── components/         # React Components (ImageUploader, etc.)
│   └── public/             # Static Assets
└── datasets/               # Training Data (Images & Labels)
```
