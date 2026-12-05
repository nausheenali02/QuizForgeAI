
from app.mcq_generator import generate_mcqs

sample_text = """
Machine Learning is a branch of Artificial Intelligence.
Supervised Learning uses labeled datasets.
Unsupervised Learning identifies patterns in unlabeled datasets.
Reinforcement Learning learns through rewards and penalties.
"""

result = generate_mcqs(sample_text, 3)

for index, question in enumerate(result["questions"], start=1):
    print(f"\nQuestion {index}: {question['question']}")

    for option, value in question["options"].items():
        print(f"{option}. {value}")

    print("Correct Answer:", question["correct_answer"])
    print("Explanation:", question["explanation"])
