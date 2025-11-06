from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from supabase import create_client, Client
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="PSE Backend API")

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://nxfcorcxnjikdwoktlxt.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY", "sb_publishable_CHaPJ4D5lNbEvKngsH8ETg_YI-U1RnW")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Pydantic models
class AnnouncementBase(BaseModel):
    title: str
    content: str
    date: str
    type: str  # "general" | "academic" | "event" | "urgent"
    isRead: bool
    studentId: Optional[str] = None

class Announcement(AnnouncementBase):
    id: str

class AnnouncementCreate(AnnouncementBase):
    pass

class AnnouncementUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    date: Optional[str] = None
    type: Optional[str] = None
    isRead: Optional[bool] = None
    studentId: Optional[str] = None

# Routes
@app.get("/announcements", response_model=List[Announcement])
async def get_announcements(studentId: Optional[str] = Query(None)):
    try:
        query = supabase.table('announcements').select('*').order('date', desc=True)
        if studentId:
            query = query.or_(f'studentId.is.null,studentId.eq.{studentId}')
        response = query.execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/announcements", response_model=Announcement)
async def create_announcement(announcement: AnnouncementCreate):
    try:
        response = supabase.table('announcements').insert(announcement.dict()).select().single().execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/announcements/{announcement_id}", response_model=Announcement)
async def update_announcement(announcement_id: str, announcement: AnnouncementUpdate):
    try:
        response = supabase.table('announcements').update(announcement.dict(exclude_unset=True)).eq('id', announcement_id).select().single().execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/announcements/{announcement_id}")
async def delete_announcement(announcement_id: str):
    try:
        supabase.table('announcements').delete().eq('id', announcement_id).execute()
        return {"message": "Announcement deleted"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.patch("/announcements/{announcement_id}/read", response_model=Announcement)
async def mark_announcement_as_read(announcement_id: str):
    try:
        response = supabase.table('announcements').update({"isRead": True}).eq('id', announcement_id).select().single().execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
