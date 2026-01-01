from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from api.auth import get_current_user
from models.models import User, Family, Invitation, InvitationStatus
import uuid6
import uuid
from pydantic import BaseModel
from typing import List

router = APIRouter(prefix="/families", tags=["families"])

class FamilyCreate(BaseModel):
    name: str

class InviteRequest(BaseModel):
    email: str

@router.post("")
async def create_family(
    family_data: FamilyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.family_id:
        raise HTTPException(status_code=400, detail="User already belongs to a family")
        
    family_id = uuid6.uuid7()
    family = Family(
        id=family_id,
        name=family_data.name,
        owner_id=current_user.id
    )
    
    current_user.family_id = family_id
    db.add(family)
    db.commit()
    db.refresh(family)
    
    return family

@router.post("/invite")
async def invite_member(
    invite_data: InviteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.family_id:
        raise HTTPException(status_code=400, detail="User must belong to a family to invite others")
        
    # Check if invitation already exists
    existing = db.query(Invitation).filter(
        Invitation.family_id == current_user.family_id,
        Invitation.invitee_email == invite_data.email,
        Invitation.status == InvitationStatus.PENDING
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Invitation already pending")
        
    invitation = Invitation(
        id=uuid6.uuid7(),
        family_id=current_user.family_id,
        inviter_id=current_user.id,
        invitee_email=invite_data.email
    )
    
    db.add(invitation)
    db.commit()
    
    return {"message": "Invitation sent"}

@router.get("/invitations")
async def list_invitations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # This is a bit tricky since invitations are by email
    # In a real app, we'd match the current user's email
    invites = db.query(Invitation).filter(
        Invitation.invitee_email == current_user.email,
        Invitation.status == InvitationStatus.PENDING
    ).all()
    return invites

@router.post("/invitations/{invite_id}/accept")
async def accept_invitation(
    invite_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.family_id:
        raise HTTPException(status_code=400, detail="User already in a family")
        
    invitation = db.query(Invitation).filter(
        Invitation.id == invite_id,
        Invitation.invitee_email == current_user.email
    ).first()
    
    if not invitation:
        raise HTTPException(status_code=404, detail="Invitation not found")
        
    invitation.status = InvitationStatus.ACCEPTED
    current_user.family_id = invitation.family_id
    
    # Void other invites
    db.query(Invitation).filter(
        Invitation.invitee_email == current_user.email,
        Invitation.status == InvitationStatus.PENDING
    ).update({"status": InvitationStatus.DECLINED})
    
    db.commit()
    return {"message": "Joined family successfully"}
