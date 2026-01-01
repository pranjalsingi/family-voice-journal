from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session
from core.database import get_db
from api.auth import get_current_user
from models.models import User, Entry, Family
import uuid6
import os
from typing import List, Optional
from datetime import datetime
from services.transcription import transcribe_audio

router = APIRouter(prefix="/entries", tags=["entries"])

STORAGE_PATH = "storage/audio"
os.makedirs(STORAGE_PATH, exist_ok=True)

@router.post("")
async def create_entry(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    is_private: bool = Form(True),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    entry_id = uuid6.uuid7()
    file_ext = file.filename.split(".")[-1] if "." in file.filename else "webm"
    file_path = f"{STORAGE_PATH}/{entry_id}.{file_ext}"
    
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
        
    entry = Entry(
        id=entry_id,
        user_id=current_user.id,
        family_id=current_user.family_id if not is_private else None,
        is_private=is_private,
        audio_path=file_path,
        transcript=None # Will be processed later
    )
    
    db.add(entry)
    db.commit()
    db.refresh(entry)
    
    # Trigger transcription in background
    background_tasks.add_task(transcribe_audio, entry.id, file_path, db)
    
    return entry

@router.get("")
async def list_entries(
    limit: int = 20,
    cursor: Optional[datetime] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Entry)
    
    if current_user.family_id:
        # Combined logic: (Family entries AND not private) OR (Own entries AND is private)
        query = query.filter(
            ((Entry.family_id == current_user.family_id) & (Entry.is_private == False)) |
            ((Entry.user_id == current_user.id) & (Entry.is_private == True))
        )
    else:
        # Just own entries if no family
        query = query.filter(Entry.user_id == current_user.id)
        
    if cursor:
        query = query.filter(Entry.created_at < cursor)
        
    entries = query.order_by(Entry.created_at.desc()).limit(limit).all()
    
    return entries
