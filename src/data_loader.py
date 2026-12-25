# Dummy module: data_loader

from pathlib import Path
import pymupdf


def load_pdfs(data_dir="data/dsa_pdfs"):
    documents = []

    pdf_files = list(Path(data_dir).glob("*.pdf"))

    if not pdf_files:
        raise FileNotFoundError(
            f"No PDF files found in {data_dir}"
        )

    for pdf_path in pdf_files:
        print(f"[INFO] Loading: {pdf_path.name}")

        pdf = pymupdf.open(pdf_path)

        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text").strip()

            if text:
                documents.append({
                    "text": text,
                    "source": pdf_path.name,
                    "page": page_number
                })

        pdf.close()

    print(f"[INFO] Extracted {len(documents)} pages")

    return documents
