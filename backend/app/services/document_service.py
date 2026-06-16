import os
import uuid
from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException, UploadFile

from app.models.document import Document
from app.schemas.schemas import DocumentOut
from app.db.faiss_store import faiss_manager
from app.services.log_service import log_action
from app.core.config import settings


def _enrich(doc: Document) -> DocumentOut:
    return DocumentOut(
        id=doc.id,
        filename=doc.filename,
        original_name=doc.original_name,
        file_size=doc.file_size,
        uploaded_by=doc.uploaded_by,
        uploader_name=doc.uploader.name if doc.uploader else None,
        created_at=doc.created_at,
    )


async def upload_document(file: UploadFile, uploader_id: int, db: Session) -> DocumentOut:
    if not file.filename.endswith((".txt", ".pdf")):
        raise HTTPException(status_code=400, detail="Only .txt and .pdf files are supported")

    content_bytes = await file.read()
    content = content_bytes.decode("utf-8", errors="ignore")

    if not content.strip():
        raise HTTPException(status_code=400, detail="File is empty")

    # Save file to disk
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    unique_name = f"{uuid.uuid4().hex}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_name)
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)

    # Save metadata to DB
    doc = Document(
        filename=unique_name,
        original_name=file.filename,
        content=content,
        file_size=len(content_bytes),
        uploaded_by=uploader_id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Index in FAISS
    faiss_manager.add_document(doc.id, content)

    log_action(db, uploader_id, "doc_upload", {"doc_id": doc.id, "filename": file.filename})
    return _enrich(doc)


def get_documents(db: Session) -> List[DocumentOut]:
    docs = db.query(Document).order_by(Document.created_at.desc()).all()
    return [_enrich(d) for d in docs]


def delete_document(doc_id: int, admin_id: int, db: Session):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Remove from FAISS
    faiss_manager.remove_document(doc_id)

    # Remove file from disk
    file_path = os.path.join(settings.UPLOAD_DIR, doc.filename)
    if os.path.exists(file_path):
        os.remove(file_path)

    db.delete(doc)
    db.commit()
    log_action(db, admin_id, "doc_delete", {"doc_id": doc_id})
