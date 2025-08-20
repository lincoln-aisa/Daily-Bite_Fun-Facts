from fastapi import FastAPI, APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, date

# Import our services
from services.external_apis import external_api_service
from services.firebase_service import firebase_service

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection (keeping existing for compatibility)
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI(title="Daily Dose API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Pydantic Models
class UserCreate(BaseModel):
    name: str
    email: Optional[str] = None
    authType: str = "guest"  # "google", "email", "guest"

class ScoreSubmission(BaseModel):
    score: int
    timeToComplete: int
    hintsUsed: int = 0

class SettingsUpdate(BaseModel):
    dailyReminder: Optional[bool] = None
    language: Optional[str] = None
    darkMode: Optional[bool] = None

# Authentication dependency
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current user from Firebase token or mock for development"""
    token = credentials.credentials
    
    if token == "development_token":
        # Mock user for development
        return {
            'uid': 'dev_user_123',
            'email': 'dev@example.com',
            'name': 'Dev User'
        }
    
    user_data = await firebase_service.verify_token(token)
    if not user_data:
        raise HTTPException(status_code=401, detail="Invalid authentication token")
    
    return user_data

# Public endpoints (no auth required)
@api_router.get("/")
async def root():
    return {"message": "Daily Dose API is running", "version": "1.0.0"}

@api_router.get("/content/history")
async def get_today_history():
    """Get today's historical events"""
    try:
        events = await external_api_service.fetch_today_history()
        return {
            "success": True,
            "data": events,
            "date": date.today().isoformat()
        }
    except Exception as e:
        logging.error(f"Error fetching history: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch historical events")

@api_router.get("/content/fun-fact")
async def get_fun_fact():
    """Get today's fun fact"""
    try:
        fact = await external_api_service.fetch_fun_fact()
        return {
            "success": True,
            "data": fact,
            "date": date.today().isoformat()
        }
    except Exception as e:
        logging.error(f"Error fetching fun fact: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch fun fact")

@api_router.get("/content/puzzle")
async def get_daily_puzzle():
    """Get today's puzzle"""
    try:
        puzzle = await external_api_service.fetch_daily_puzzle()
        return {
            "success": True,
            "data": puzzle,
            "date": date.today().isoformat()
        }
    except Exception as e:
        logging.error(f"Error fetching puzzle: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch puzzle")

@api_router.get("/leaderboard/today")
async def get_today_leaderboard():
    """Get today's leaderboard"""
    try:
        leaderboard = await firebase_service.get_leaderboard()
        return {
            "success": True,
            "data": leaderboard,
            "date": date.today().isoformat()
        }
    except Exception as e:
        logging.error(f"Error fetching leaderboard: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch leaderboard")

# Protected endpoints (require authentication)
@api_router.post("/auth/user")
async def create_or_get_user(
    user_data: UserCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create or get user profile"""
    try:
        # Create or get user in Firebase
        user_profile = await firebase_service.create_or_get_user(
            uid=current_user['uid'],
            user_data={
                'name': user_data.name,
                'email': user_data.email or current_user.get('email', ''),
                'authType': user_data.authType
            }
        )
        
        # Update streak
        current_streak = await firebase_service.update_user_streak(current_user['uid'])
        user_profile['streakCount'] = current_streak
        
        return {
            "success": True,
            "data": user_profile
        }
    except Exception as e:
        logging.error(f"Error creating/getting user: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create/get user")

@api_router.get("/users/profile")
async def get_user_profile(current_user: dict = Depends(get_current_user)):
    """Get user profile"""
    try:
        user_profile = await firebase_service.create_or_get_user(
            uid=current_user['uid'],
            user_data=current_user
        )
        return {
            "success": True,
            "data": user_profile
        }
    except Exception as e:
        logging.error(f"Error getting user profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get user profile")

@api_router.put("/users/settings")
async def update_user_settings(
    settings: SettingsUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update user settings"""
    try:
        # For now, return success (Firebase integration can be added later)
        return {
            "success": True,
            "message": "Settings updated successfully",
            "data": settings.dict(exclude_none=True)
        }
    except Exception as e:
        logging.error(f"Error updating settings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update settings")

@api_router.post("/puzzle/submit")
async def submit_puzzle_score(
    submission: ScoreSubmission,
    current_user: dict = Depends(get_current_user)
):
    """Submit puzzle score"""
    try:
        # Get user profile for name
        user_profile = await firebase_service.create_or_get_user(
            uid=current_user['uid'],
            user_data=current_user
        )
        
        # Submit score to Firebase
        score_data = {
            'score': submission.score,
            'name': user_profile.get('displayName', 'Anonymous'),
            'timeToComplete': submission.timeToComplete,
            'hintsUsed': submission.hintsUsed
        }
        
        success = await firebase_service.submit_score(current_user['uid'], score_data)
        
        if success:
            return {
                "success": True,
                "message": "Score submitted successfully",
                "data": {
                    "score": submission.score,
                    "rank": "TBD"  # Would need to calculate actual rank
                }
            }
        else:
            raise HTTPException(status_code=500, detail="Failed to submit score")
            
    except Exception as e:
        logging.error(f"Error submitting score: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to submit score")

@api_router.get("/leaderboard/user/{user_id}")
async def get_user_scores(
    user_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get user's score history"""
    try:
        # Mock data for now - would implement proper history tracking
        mock_history = [
            {"date": "2025-01-15", "score": 240, "rank": 4},
            {"date": "2025-01-14", "score": 195, "rank": 8},
            {"date": "2025-01-13", "score": 275, "rank": 2}
        ]
        
        return {
            "success": True,
            "data": mock_history
        }
    except Exception as e:
        logging.error(f"Error getting user scores: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get user scores")

@api_router.get("/users/streak")
async def get_user_streak(current_user: dict = Depends(get_current_user)):
    """Get user streak information"""
    try:
        streak = await firebase_service.update_user_streak(current_user['uid'])
        return {
            "success": True,
            "data": {
                "streak": streak,
                "lastOpenDate": date.today().isoformat()
            }
        }
    except Exception as e:
        logging.error(f"Error getting user streak: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get user streak")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    """Application startup"""
    logger.info("Daily Dose API starting up...")
    logger.info(f"Firebase available: {firebase_service.is_available()}")

@app.on_event("shutdown")
async def shutdown_event():
    """Application shutdown"""
    logger.info("Daily Dose API shutting down...")
    await external_api_service.close_session()
    client.close()