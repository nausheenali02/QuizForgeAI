import pymupdf
from docx import Document
from io import BytesIO


def extract_text(file_content: bytes, filename: str) -> str:
    """
    Extract text from PDF or DOCX documents.
    """

    extension = filename.lower().split(".")[-1]

    if extension == "pdf":
        pdf = pymupdf.open(
            stream=file_content,
            filetype="pdf"
        )

        text = "\n".join(
            page.get_text() for page in pdf
        )

        pdf.close()
        return text.strip()

    elif extension == "docx":
        document = Document(BytesIO(file_content))

        text = "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
        )

        return text.strip()

    else:
        raise ValueError("Unsupported file format")
