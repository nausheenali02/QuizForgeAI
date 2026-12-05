# QuizForge AI 🚀

**An AI-powered MCQ Quiz Generator that transforms your study documents into interactive quizzes.**

QuizForge AI is a web-based application that uses Google's Gemini AI to generate multiple-choice questions (MCQs) from uploaded PDF and DOCX documents. Users can customize the number and difficulty of questions, attempt timed quizzes, review answers, and track their performance.

## ✨ Features

### 📄 Document Upload
- Upload PDF and DOCX study documents.
- Automatic text extraction from uploaded files.
- Supports files up to 50 MB.

### 🤖 AI-Powered MCQ Generation
- Generate 10–100 multiple-choice questions.
- Choose difficulty levels: Easy, Medium, Hard, or Mixed.
- Four answer options for each question.
- Correct answers and AI-generated explanations.

### 📝 Interactive Quiz
- User-friendly quiz interface.
- Navigate between questions.
- Question palette to jump to any question.
- Mark questions for review.
- Track answered and unanswered questions.

### ⏱️ Quiz Timer
- Choose from predefined timer durations.
- Set a custom timer.
- Automatic quiz submission when time expires.

### 📊 Performance Analytics
- Automatic score calculation.
- Accuracy and completion-time tracking.
- Difficulty-wise performance analysis.
- Weak-area identification.
- Detailed answer review with explanations.

### 🔐 User Authentication
- User registration and login.
- Password hashing.
- JWT-based authentication.
- Protected user profile endpoint.
- Logout and session management.

### 📚 Quiz History
- Save completed quiz results.
- View previous quiz performances.
- Delete individual quiz records.
- Clear quiz history.
- Separate quiz history for each user account in browser storage.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, FastAPI |
| AI Model | Google Gemini |
| Document Processing | PyMuPDF, python-docx |
| Text Processing | LangChain |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT, Passlib, bcrypt |
| API Testing | FastAPI Swagger UI |
| Version Control | Git, GitHub |

## 📁 Project Structure

```text
QuizForgeAI/
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── index.html
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── document_processor.py
│   │   ├── mcq_generator.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   └── text_chunker.py
│   │
│   ├── requirements.txt
│   └── .env
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nausheenali02/QuizForgeAI.git

cd QuizForgeAI
```

### 2. Create a Python Virtual Environment

```bash
cd backend

python3.12 -m venv .venv
```

Activate the environment:

**macOS / Linux**
```bash
source .venv/bin/activate
```

**Windows**
```bash
.venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add the following variables:

```env
GEMINI_API_KEY=your_gemini_api_key
SECRET_KEY=your_secret_key
DATABASE_URL=your_postgresql_connection_string
```

- Get your Gemini API key from [Google AI Studio](https://aistudio.google.com/).
- Generate a secure secret key for JWT authentication.
- Configure your PostgreSQL database connection.

**Important:** Never upload your `.env` file or expose your API keys and database credentials publicly.

### 5. Start the Backend Server

From the `backend` directory, run:

```bash
python -m uvicorn app.main:app --reload
```

The backend will run at:

`http://127.0.0.1:8000`

### 6. Access API Documentation

Open the following URL in your browser:

`http://127.0.0.1:8000/docs`

FastAPI Swagger UI allows you to explore and test the API endpoints.

### 7. Run the Frontend

Open `frontend/index.html` in your browser using VS Code Live Server or another local development server.

Make sure the backend is running while using the application.

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `SECRET_KEY` | Secret key used for JWT authentication |
| `DATABASE_URL` | PostgreSQL database connection URL |

## 🔌 Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome message |
| GET | `/health` | Backend health check |
| POST | `/upload` | Upload and process a document |
| POST | `/generate-mcqs` | Generate MCQs from a document |
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Get authenticated user profile |

## 🔮 Future Enhancements

- Deploy the application for public access.
- Add support for additional document formats.
- Implement persistent cloud-based quiz history.
- Add advanced learning and performance insights.
- Introduce more personalized quiz-generation options.

## 👩‍💻 Developer

**Nausheen Ali**

B.Tech Computer Science Engineering | AI/ML

- GitHub: [nausheenali02](https://github.com/nausheenali02)
- LinkedIn: [Nausheen Ali](https://www.linkedin.com/in/nausheen-ali-72583628a/)

---

⭐ If you find QuizForge AI interesting, consider giving this repository a star!

**QuizForge AI — Upload. Generate. Practice. Improve.**
