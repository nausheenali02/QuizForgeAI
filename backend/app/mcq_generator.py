
import os
import json
from dotenv import load_dotenv
from google import genai

# ============================================
# LOAD ENVIRONMENT VARIABLES
# ============================================

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from the .env file.")

client = genai.Client(api_key=api_key)


# ============================================
# DIFFICULTY INSTRUCTIONS
# ============================================

DIFFICULTY_INSTRUCTIONS = {

    "easy": """
    Generate beginner-friendly questions.

    Focus on:
    - Basic definitions
    - Fundamental concepts
    - Direct factual questions
    - Simple understanding

    Avoid complicated reasoning.
    """,

    "medium": """
    Generate intermediate-level questions.

    Focus on:
    - Conceptual understanding
    - Application of concepts
    - Comparisons
    - Understanding relationships between topics

    Require students to think before answering.
    """,

    "hard": """
    Generate advanced and challenging questions.

    Focus on:
    - Deep conceptual understanding
    - Multi-step reasoning
    - Critical thinking
    - Analysis of complex concepts
    - Application of multiple concepts together

    Avoid simple definition-based questions.
    """,

    "mixed": """
    Generate a balanced combination of difficulty levels.

    Distribution:
    - Approximately 30% Easy questions
    - Approximately 40% Medium questions
    - Approximately 30% Hard questions

    Include a variety of factual, conceptual and analytical questions.
    """
}


# ============================================
# GENERATE MCQS
# ============================================

def generate_mcqs(
    text: str,
    number_of_questions: int,
    difficulty: str = "mixed"
):

    # Validate input

    if not text or not text.strip():
        raise ValueError("Study material is empty.")

    if not 1 <= number_of_questions <= 100:
        raise ValueError("Question count must be between 1 and 100.")

    difficulty = difficulty.lower().strip()

    if difficulty not in DIFFICULTY_INSTRUCTIONS:
        raise ValueError("Invalid difficulty level.")


    difficulty_instruction = DIFFICULTY_INSTRUCTIONS[difficulty]


    # ============================================
    # GEMINI PROMPT
    # ============================================

    prompt = f"""
You are an expert exam question generator.

Your task is to generate exactly {number_of_questions}
high-quality multiple-choice questions.

SELECTED DIFFICULTY LEVEL: {difficulty.upper()}

DIFFICULTY GUIDELINES:

{difficulty_instruction}

GENERAL REQUIREMENTS:

1. Generate exactly {number_of_questions} questions.
2. Base every question ONLY on the provided study material.
3. Each question must contain exactly four options.
4. Label options A, B, C and D.
5. Only one option must be correct.
6. Include the correct answer key.
7. Include a clear explanation for each answer.
8. Avoid duplicate or repetitive questions.
9. Ensure incorrect options are plausible.
10. Do not introduce facts outside the study material.
11. Use clear and grammatically correct language.
12. Do not reveal the correct answer within the question.

RETURN ONLY VALID JSON in this exact format:

{{
    "questions": [
        {{
            "question": "Question text",
            "options": {{
                "A": "Option A",
                "B": "Option B",
                "C": "Option C",
                "D": "Option D"
            }},
            "correct_answer": "A",
            "explanation": "Explanation of the correct answer."
        }}
    ]
}}

STUDY MATERIAL:

{text}
"""


    # ============================================
    # CALL GEMINI API
    # ============================================

    try:

        print("Sending request to Gemini...")
        print("Difficulty:", difficulty)
        print("Requested questions:", number_of_questions)

        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
            config={
                "response_mime_type": "application/json"
            }
        )


        # ============================================
        # PARSE RESPONSE
        # ============================================

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        result = json.loads(response.text)

        if "questions" not in result:
            raise ValueError("Questions field missing from Gemini response.")

        questions = result["questions"]

        if not isinstance(questions, list):
            raise ValueError("Invalid questions format.")

        if len(questions) != number_of_questions:
            raise ValueError(
                f"Expected {number_of_questions} questions, "
                f"but Gemini generated {len(questions)}."
            )


        # ============================================
        # VALIDATE EACH QUESTION
        # ============================================

        required_options = {"A", "B", "C", "D"}

        for index, question in enumerate(questions):

            required_fields = [
                "question",
                "options",
                "correct_answer",
                "explanation"
            ]

            if not isinstance(question, dict):
                raise ValueError(
                    f"Question {index + 1} has invalid format."
                )

            if not all(field in question for field in required_fields):
                raise ValueError(
                    f"Question {index + 1} has missing fields."
                )

            if not isinstance(question["options"], dict):
                raise ValueError(
                    f"Question {index + 1} has invalid options."
                )

            if set(question["options"].keys()) != required_options:
                raise ValueError(
                    f"Question {index + 1} must have A, B, C and D options."
                )

            if question["correct_answer"] not in required_options:
                raise ValueError(
                    f"Question {index + 1} has invalid correct answer."
                )

            if not all(
                isinstance(question["options"][key], str)
                and question["options"][key].strip()
                for key in required_options
            ):
                raise ValueError(
                    f"Question {index + 1} has empty or invalid options."
                )


        print(
            f"Successfully generated {len(questions)} "
            f"{difficulty} MCQs."
        )

        return result


    except json.JSONDecodeError as e:

        print("JSON PARSING ERROR:", repr(e))

        raise ValueError("Gemini returned invalid JSON.")

    except Exception as e:

        print("GEMINI GENERATION ERROR:", repr(e))

        raise
