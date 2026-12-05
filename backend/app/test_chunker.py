from app.text_chunker import split_text

sample_text = """
Machine Learning is a branch of Artificial Intelligence.
It enables computers to learn from data without explicit programming.

Supervised Learning uses labeled datasets.
Unsupervised Learning identifies patterns in unlabeled datasets.
Reinforcement Learning learns through rewards and penalties.
""" * 20

chunks = split_text(sample_text)

print("Total chunks generated:", len(chunks))

for index, chunk in enumerate(chunks, start=1):
    print(f"\n--- Chunk {index} ---")
    print(chunk[:150])
