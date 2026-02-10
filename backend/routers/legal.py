from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import models
import schemas
from database import get_db

router = APIRouter(prefix="/legal", tags=["legal"])

@router.post("/", response_model=schemas.LegalDocument)
def create_legal_document(document: schemas.LegalDocumentCreate, db: Session = Depends(get_db)):
    db_document = models.LegalDocument(**document.dict())
    db.add(db_document)
    db.commit()
    db.refresh(db_document)
    return db_document

@router.get("/", response_model=List[schemas.LegalDocument])
def get_legal_documents(document_type: str = None, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    query = db.query(models.LegalDocument)
    if document_type:
        query = query.filter(models.LegalDocument.document_type == document_type)
    return query.offset(skip).limit(limit).all()

@router.get("/{document_id}", response_model=schemas.LegalDocument)
def get_legal_document(document_id: int, db: Session = Depends(get_db)):
    document = db.query(models.LegalDocument).filter(models.LegalDocument.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    return document

@router.delete("/{document_id}")
def delete_legal_document(document_id: int, db: Session = Depends(get_db)):
    document = db.query(models.LegalDocument).filter(models.LegalDocument.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    db.delete(document)
    db.commit()
    return {"message": "Document deleted successfully"}
