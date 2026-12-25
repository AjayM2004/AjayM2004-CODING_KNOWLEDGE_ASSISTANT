import os
from google import genai
class ResponseGenerator:

    def __init__(self):

        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError("GEMINI_API_KEY missing in .env")

        self.client = genai.Client(api_key=api_key)

        self.model = "gemini-3.5-flash-lite"

    def generate(self, query, retrieved_chunks):

        if not retrieved_chunks:
            return "No relevant DSA notes found."

        context = ""

        for i, chunk in enumerate(retrieved_chunks, start=1):

            metadata = chunk["metadata"]

            context += f"""
SOURCE {i}:
PDF: {metadata['source']}
PAGE: {metadata['page']}

CONTENT:
{chunk['text']}

-------------------------
"""

        prompt = f"""
You are DSA Memory, a personal DSA knowledge assistant.

The user wants to revisit their previously saved solutions.

USER QUESTION:
{query}

RETRIEVED PERSONAL NOTES:
{context}

INSTRUCTIONS:

1. Use the retrieved notes that match the problem as the source
   of truth for its variant, rules, constraints, terminology,
   and edge cases. Ignore unrelated retrieved notes.
2. Explain the approach in the notes accurately. Do not claim
   that code or approaches you generate were saved in the PDFs.
3. When the user asks for an approach missing from the notes
   (such as brute force), derive it from the matching notes'
   problem definition and reasoning. Do not stop at saying that
   the approach is missing if the notes contain enough
   information to derive it.
4. Keep generated code consistent with the problem variant and
   language shown in the notes. Provide complete code, and check
   that its cases, indexes, and variables are internally
   consistent before answering.
5. If the notes do not provide enough information to identify
   the problem variant or derive a correct solution, say what
   is missing instead of guessing.
6. Mention the PDF name and page number for information from the
   notes. Clearly label generated approaches and code as
   derived/generated, not as copied from the notes.

Answer the user's question directly. Include the relevant
solution from the notes, its explanation and edge cases, and
any requested generated approach or code. Include complexity
when it is useful; do not add unrelated sections.
"""

        response = self.client.models.generate_content(
            model=self.model,
            contents=prompt
        )

        return response.text
