from sqlalchemy.orm import Session

from app.db.faiss_store import faiss_manager
from app.models.document import Document
from app.schemas.schemas import SearchResponse, SearchResult
from app.services.log_service import log_action


def semantic_search(query: str, top_k: int, user_id: int, db: Session) -> SearchResponse:
    if not query.strip():
        return SearchResponse(query=query, results=[], total=0)

    raw_results = faiss_manager.search(query, top_k=top_k)

    results = []
    seen_doc_ids = set()

    for r in raw_results:
        doc = db.query(Document).filter(Document.id == r["doc_id"]).first()
        if doc:
            results.append(
                SearchResult(
                    doc_id=doc.id,
                    document_name=doc.original_name,
                    chunk=r["chunk"],
                    score=round(r["score"], 4),
                )
            )
            seen_doc_ids.add(doc.id)

    log_action(db, user_id, "search", {"query": query, "results_count": len(results)})

    return SearchResponse(query=query, results=results, total=len(results))
