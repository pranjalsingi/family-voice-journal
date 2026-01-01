from google.oauth2 import id_token
from google.auth.transport import requests
from fastapi import Header, HTTPException, Depends
from core.config import settings
from sqlalchemy.orm import Session
from core.database import get_db
from models.models import User
import uuid6

def verify_google_token(token: str):
    try:
        # Specify the CLIENT_ID of the app that accesses the backend:
        idinfo = id_token.verify_oauth2_token(token, requests.Request(), settings.GOOGLE_CLIENT_ID)

        # ID token is valid. Get the user's Google Account ID from the decoded token.
        return idinfo
    except ValueError:
        # Invalid token
        raise HTTPException(status_code=401, detail="Invalid Google token")

async def get_current_user(
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    token = authorization.split(" ")[1]
    idinfo = verify_google_token(token)
    
    google_id = idinfo['sub']
    user = db.query(User).filter(User.google_id == google_id).first()
    
    if not user:
        # Create new user if not exists
        user = User(
            id=uuid6.uuid7(),
            email=idinfo['email'],
            full_name=idinfo.get('name'),
            google_id=google_id
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
    return user
