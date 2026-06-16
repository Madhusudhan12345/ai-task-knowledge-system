import os
import json
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer
from app.core.config import settings

MODEL_NAME = "all-MiniLM-L6-v2"
DIMENSION = 384  # all-MiniLM-L6-v2 output dimension


class FAISSManager:
    def __init__(self):
        self.model = SentenceTransformer(MODEL_NAME)
        self.index_path = settings.FAISS_INDEX_PATH
        self.meta_path = f"{self.index_path}_meta.json"
        self.index = None
        self.metadata = []  # list of {"doc_id": int, "chunk": str}
        self._load_or_create()

    def _load_or_create(self):
        if os.path.exists(f"{self.index_path}.index") and os.path.exists(self.meta_path):
            self.index = faiss.read_index(f"{self.index_path}.index")
            with open(self.meta_path, "r") as f:
                self.metadata = json.load(f)
        else:
            self.index = faiss.IndexFlatL2(DIMENSION)
            self.metadata = []

    def _save(self):
        faiss.write_index(self.index, f"{self.index_path}.index")
        with open(self.meta_path, "w") as f:
            json.dump(self.metadata, f)

    def embed(self, text: str) -> np.ndarray:
        return self.model.encode([text], convert_to_numpy=True).astype("float32")

    def add_document(self, doc_id: int, text: str, chunk_size: int = 500):
        """Chunk text and add embeddings to FAISS index."""
        chunks = [text[i: i + chunk_size] for i in range(0, len(text), chunk_size)]
        for chunk in chunks:
            if chunk.strip():
                embedding = self.embed(chunk)
                self.index.add(embedding)
                self.metadata.append({"doc_id": doc_id, "chunk": chunk})
        self._save()

    def remove_document(self, doc_id: int):
        """Remove all chunks for a document (rebuild index)."""
        remaining = [(m, i) for i, m in enumerate(self.metadata) if m["doc_id"] != doc_id]
        if not remaining:
            self.index = faiss.IndexFlatL2(DIMENSION)
            self.metadata = []
        else:
            metas, keep_indices = zip(*remaining)
            self.metadata = list(metas)
            # Rebuild index with remaining vectors
            new_index = faiss.IndexFlatL2(DIMENSION)
            for idx in keep_indices:
                vec = faiss.vector_to_array(self.index.reconstruct(idx)).reshape(1, -1)
                new_index.add(vec)
            self.index = new_index
        self._save()

    def search(self, query: str, top_k: int = 5):
        """Return top_k matching chunks with doc_id and similarity score."""
        if self.index.ntotal == 0:
            return []
        query_vec = self.embed(query)
        distances, indices = self.index.search(query_vec, min(top_k, self.index.ntotal))
        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx == -1:
                continue
            meta = self.metadata[idx]
            results.append(
                {
                    "doc_id": meta["doc_id"],
                    "chunk": meta["chunk"],
                    "score": float(1 / (1 + dist)),  # convert L2 distance to similarity
                }
            )
        return results


# Singleton instance
faiss_manager = FAISSManager()
