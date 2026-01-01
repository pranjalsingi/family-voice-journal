import openai
from core.config import settings
from sqlalchemy.orm import Session
from models.models import Entry
import os

async def transcribe_audio(entry_id: str, file_path: str, db: Session):
    if not settings.OPENAI_API_KEY:
        print("OpenAI API Key not set. Skipping transcription.")
        return

    try:
        client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
        
        with open(file_path, "rb") as audio_file:
            transcript = client.audio.transcriptions.create(
                model="whisper-1", 
                file=audio_file
            )
            
        # Update entry with transcript
        entry = db.query(Entry).filter(Entry.id == entry_id).first()
        if entry:
            entry.transcript = transcript.text
            db.commit()
            
    except Exception as e:
        print(f"Transcription failed for {entry_id}: {str(e)}")
