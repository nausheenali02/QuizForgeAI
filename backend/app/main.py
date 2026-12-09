
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.document_processor import extract_text
from app.mcq_generator import generate_mcqs
from app.auth import router as auth_router

# DATABASE IMPORTS
from app.database import Base, engine
from app.models import User


# ============================================
# INITIALIZE FASTAPI
# ============================================

app = FastAPI(
    title="QuizForge AI",
    description="AI-powered MCQ generation platform",
    version="1.0.0"
)


# ============================================
# DATABASE INITIALIZATION
# ============================================

@app.on_event("startup")
def create_database_tables():
    try:
        Base.metadata.create_all(bind=engine)
        print("Database tables created successfully!")
    except Exception as e:
        print("DATABASE INITIALIZATION ERROR:", repr(e))
        raise


# ============================================
# CORS CONFIGURATION
# ============================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# AUTHENTICATION ROUTER
# ============================================

app.include_router(auth_router)


# ============================================
# FILE CONFIGURATION
# ============================================

MAX_FILE_SIZE = 50 * 1024 * 1024

ALLOWED_EXTENSIONS = [".pdf", ".docx"]

ALLOWED_DIFFICULTIES = ["easy", "medium", "hard", "mixed"]


# ============================================
# ROOT ENDPOINT
# ============================================

@app.get("/")
def home():
    return {
        "message": "Welcome to QuizForge AI!",
        "status": "Backend is running successfully"
    }


# ============================================
# HEALTH CHECK
# ============================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "message": "QuizForge AI backend is running"
    }


# ============================================
# FILE UPLOAD ENDPOINT
# ============================================

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):

    filename = file.filename.lower()

    if not any(filename.endswith(ext) for ext in ALLOWED_EXTENSIONS):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    file_content = await file.read()

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 50 MB."
        )

    try:
        extracted_text = extract_text(file_content, filename)

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in the uploaded file."
            )

        return {
            "filename": file.filename,
            "message": "File uploaded successfully!",
            "text_length": len(extracted_text)
        }

    except HTTPException:
        raise

    except Exception as e:
        print("FILE UPLOAD ERROR:", repr(e))

        raise HTTPException(
            status_code=500,
            detail=f"File processing failed: {str(e)}"
        )


# ============================================
# GENERATE MCQS ENDPOINT
# ============================================

@app.post("/generate-mcqs")
async def generate_quiz(
    file: UploadFile = File(...),
    number_of_questions: int = Form(...),
    difficulty: str = Form("mixed")
):

    try:
        # 1. VALIDATE FILE

        filename = file.filename.lower()

        if not any(filename.endswith(ext) for ext in ALLOWED_EXTENSIONS):
            raise HTTPException(
                status_code=400,
                detail="Only PDF and DOCX files are supported."
            )

        # 2. VALIDATE QUESTION COUNT

        if number_of_questions < 10 or number_of_questions > 100:
            raise HTTPException(
                status_code=400,
                detail="Question count must be between 10 and 100."
            )

        if number_of_questions % 10 != 0:
            raise HTTPException(
                status_code=400,
                detail="Question count must be in multiples of 10."
            )

        # 3. VALIDATE DIFFICULTY

        difficulty = difficulty.lower().strip()

        if difficulty not in ALLOWED_DIFFICULTIES:
            raise HTTPException(
                status_code=400,
                detail="Difficulty must be easy, medium, hard, or mixed."
            )

        # 4. READ FILE

        file_content = await file.read()

        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size must not exceed 50 MB."
            )

        # 5. EXTRACT TEXT

        extracted_text = extract_text(file_content, filename)

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in the uploaded file."
            )

        print("File:", file.filename)
        print("Extracted characters:", len(extracted_text))
        print("Selected difficulty:", difficulty)

        # 6. GENERATE MCQS USING GEMINI

        print("Generating MCQs using Gemini...")

        result = generate_mcqs(
            extracted_text,
            number_of_questions,
            difficulty
        )

        questions = result.get("questions", [])

        # 7. VALIDATE GENERATED QUESTIONS

        if len(questions) != number_of_questions:
            raise ValueError(
                f"Expected {number_of_questions} questions, "
                f"received {len(questions)}."
            )

        # 8. RETURN RESPONSE

        return {
            "filename": file.filename,
            "message": "MCQs generated successfully!",
            "requested_questions": number_of_questions,
            "generated_questions": len(questions),
            "difficulty": difficulty,
            "questions": questions
        }

    except HTTPException:
        raise

    except Exception as e:
        print("\n========== MCQ GENERATION ERROR ==========")
        print(repr(e))
        print("==========================================\n")

        raise HTTPException(
            status_code=502,
            detail=f"MCQ generation failed: {str(e)}"
        )
