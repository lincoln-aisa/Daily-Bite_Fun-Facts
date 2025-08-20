import os
import json
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime, date
import firebase_admin
from firebase_admin import credentials, firestore, auth
from pathlib import Path

logger = logging.getLogger(__name__)

class FirebaseService:
    """Firebase service for authentication and Firestore operations"""
    
    def __init__(self):
        self.db = None
        self.app = None
        self._initialize_firebase()
    
    def _initialize_firebase(self):
        """Initialize Firebase Admin SDK"""
        try:
            # Check if Firebase is already initialized
            if not firebase_admin._apps:
                # Try to load service account from environment variable
                firebase_config = os.environ.get('FIREBASE_SERVICE_ACCOUNT')
                
                if firebase_config:
                    # Parse JSON from environment variable
                    service_account_info = json.loads(firebase_config)
                    cred = credentials.Certificate(service_account_info)
                else:
                    # Fallback: look for service account file
                    service_account_path = Path(__file__).parent.parent / 'secrets' / 'firebase-admin.json'
                    if service_account_path.exists():
                        cred = credentials.Certificate(str(service_account_path))
                    else:
                        # Use mock mode for development without Firebase
                        logger.warning("Firebase credentials not found. Running in mock mode.")
                        return
                
                self.app = firebase_admin.initialize_app(cred)
                self.db = firestore.client()
                logger.info("Firebase initialized successfully")
            else:
                self.app = firebase_admin.get_app()
                self.db = firestore.client()
        
        except Exception as e:
            logger.error(f"Firebase initialization failed: {str(e)}")
            # Continue without Firebase for development
            self.db = None
    
    def is_available(self) -> bool:
        """Check if Firebase is available"""
        return self.db is not None
    
    async def create_or_get_user(self, uid: str, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create or get user profile"""
        if not self.is_available():
            return self._mock_user_data(uid, user_data)
        
        try:
            user_ref = self.db.collection('users').document(uid)
            user_doc = user_ref.get()
            
            if user_doc.exists:
                return user_doc.to_dict()
            else:
                # Create new user
                new_user = {
                    'uid': uid,
                    'displayName': user_data.get('name', 'Anonymous User'),
                    'email': user_data.get('email', ''),
                    'avatar': user_data.get('name', 'AU')[:2].upper(),
                    'streakCount': 1,
                    'lastOpenDate': date.today().isoformat(),
                    'totalPoints': 0,
                    'createdAt': firestore.SERVER_TIMESTAMP,
                    'settings': {
                        'dailyReminder': True,
                        'language': 'English',
                        'darkMode': False
                    },
                    'badges': [
                        {'id': 1, 'name': 'Welcome', 'description': 'Joined Daily Dose', 'earned': True, 'earnedAt': firestore.SERVER_TIMESTAMP},
                        {'id': 2, 'name': 'Week Warrior', 'description': 'Complete 7 days in a row', 'earned': False},
                        {'id': 3, 'name': 'Fact Master', 'description': 'Read 100 fun facts', 'earned': False},
                        {'id': 4, 'name': 'Puzzle Pro', 'description': 'Solve 30 puzzles without hints', 'earned': False}
                    ]
                }
                
                user_ref.set(new_user)
                return new_user
                
        except Exception as e:
            logger.error(f"Error creating/getting user: {str(e)}")
            return self._mock_user_data(uid, user_data)
    
    async def update_user_streak(self, uid: str) -> int:
        """Update user streak based on last open date"""
        if not self.is_available():
            return 1
        
        try:
            user_ref = self.db.collection('users').document(uid)
            user_doc = user_ref.get()
            
            if not user_doc.exists:
                return 1
            
            user_data = user_doc.to_dict()
            last_open_str = user_data.get('lastOpenDate')
            current_streak = user_data.get('streakCount', 0)
            today = date.today()
            
            if last_open_str:
                last_open = date.fromisoformat(last_open_str)
                days_diff = (today - last_open).days
                
                if days_diff == 1:
                    # Consecutive day, increment streak
                    new_streak = current_streak + 1
                elif days_diff == 0:
                    # Same day, keep streak
                    new_streak = current_streak
                else:
                    # Gap > 1 day, reset streak
                    new_streak = 1
            else:
                new_streak = 1
            
            # Update user data
            user_ref.update({
                'streakCount': new_streak,
                'lastOpenDate': today.isoformat()
            })
            
            return new_streak
            
        except Exception as e:
            logger.error(f"Error updating streak: {str(e)}")
            return 1
    
    async def submit_score(self, uid: str, score_data: Dict[str, Any]) -> bool:
        """Submit user score to leaderboard"""
        if not self.is_available():
            return True  # Mock success
        
        try:
            today_str = date.today().isoformat()
            
            # Update daily leaderboard
            daily_ref = self.db.collection('daily').document(today_str)
            
            # Use transaction to ensure consistency
            @firestore.transactional
            def update_leaderboard(transaction):
                daily_doc = daily_ref.get(transaction=transaction)
                
                if daily_doc.exists:
                    daily_data = daily_doc.to_dict()
                    top_scores = daily_data.get('topScores', [])
                else:
                    top_scores = []
                
                # Add/update user score
                user_found = False
                for i, entry in enumerate(top_scores):
                    if entry['uid'] == uid:
                        # Update existing score if higher
                        if score_data['score'] > entry['score']:
                            top_scores[i] = {
                                'uid': uid,
                                'name': score_data['name'],
                                'score': score_data['score'],
                                'submittedAt': firestore.SERVER_TIMESTAMP
                            }
                        user_found = True
                        break
                
                if not user_found:
                    top_scores.append({
                        'uid': uid,
                        'name': score_data['name'],
                        'score': score_data['score'],
                        'submittedAt': firestore.SERVER_TIMESTAMP
                    })
                
                # Sort and keep top 50
                top_scores.sort(key=lambda x: x['score'], reverse=True)
                top_scores = top_scores[:50]
                
                # Update document
                transaction.set(daily_ref, {
                    'date': today_str,
                    'topScores': top_scores
                }, merge=True)
            
            # Run transaction
            transaction = self.db.transaction()
            update_leaderboard(transaction)
            
            # Also update user's total points
            user_ref = self.db.collection('users').document(uid)
            user_ref.update({
                'totalPoints': firestore.Increment(score_data['score'])
            })
            
            return True
            
        except Exception as e:
            logger.error(f"Error submitting score: {str(e)}")
            return False
    
    async def get_leaderboard(self, date_str: Optional[str] = None) -> List[Dict[str, Any]]:
        """Get leaderboard for specific date"""
        if not self.is_available():
            return self._mock_leaderboard()
        
        try:
            if not date_str:
                date_str = date.today().isoformat()
            
            daily_ref = self.db.collection('daily').document(date_str)
            daily_doc = daily_ref.get()
            
            if daily_doc.exists:
                daily_data = daily_doc.to_dict()
                top_scores = daily_data.get('topScores', [])
                
                # Add rank to each entry
                for i, entry in enumerate(top_scores):
                    entry['rank'] = i + 1
                
                return top_scores
            else:
                return []
                
        except Exception as e:
            logger.error(f"Error getting leaderboard: {str(e)}")
            return self._mock_leaderboard()
    
    async def verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Verify Firebase ID token"""
        if not self.is_available():
            return {'uid': 'mock_user', 'email': 'mock@example.com'}
        
        try:
            decoded_token = auth.verify_id_token(token)
            return decoded_token
        except Exception as e:
            logger.error(f"Token verification failed: {str(e)}")
            return None
    
    def _mock_user_data(self, uid: str, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Mock user data for development"""
        return {
            'uid': uid,
            'displayName': user_data.get('name', 'Mock User'),
            'email': user_data.get('email', 'mock@example.com'),
            'avatar': user_data.get('name', 'MU')[:2].upper(),
            'streakCount': 5,
            'totalPoints': 150,
            'settings': {
                'dailyReminder': True,
                'language': 'English',
                'darkMode': False
            },
            'badges': [
                {'id': 1, 'name': 'Welcome', 'description': 'Joined Daily Dose', 'earned': True},
                {'id': 2, 'name': 'Week Warrior', 'description': 'Complete 7 days in a row', 'earned': False}
            ]
        }
    
    def _mock_leaderboard(self) -> List[Dict[str, Any]]:
        """Mock leaderboard data"""
        return [
            {'uid': 'user1', 'name': 'Alex Chen', 'score': 285, 'rank': 1},
            {'uid': 'user2', 'name': 'Sarah Johnson', 'score': 270, 'rank': 2},
            {'uid': 'user3', 'name': 'Mike Rodriguez', 'score': 255, 'rank': 3}
        ]

# Global instance
firebase_service = FirebaseService()