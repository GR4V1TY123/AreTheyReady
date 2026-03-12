import json
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

with open("knowledge_base.json") as f:
    concepts = json.load(f)
embeddings = model.encode(concepts)
dimension = embeddings.shape[1]
index = faiss.IndexFlatL2(dimension)
index.add(np.array(embeddings).astype("float32"))
faiss.write_index(index, "faiss_index.bin")
print("Index created and saved.")