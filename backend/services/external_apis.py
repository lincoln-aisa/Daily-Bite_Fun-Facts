import aiohttp
import asyncio
import random
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime, date
from urllib.parse import quote

logger = logging.getLogger(__name__)

class ExternalAPIService:
    """Service to fetch data from free external APIs"""
    
    def __init__(self):
        self.session = None
    
    async def get_session(self):
        """Get or create aiohttp session"""
        if self.session is None:
            timeout = aiohttp.ClientTimeout(total=30)
            self.session = aiohttp.ClientSession(timeout=timeout)
        return self.session
    
    async def close_session(self):
        """Close aiohttp session"""
        if self.session:
            await self.session.close()
            self.session = None
    
    async def fetch_today_history(self) -> List[Dict[str, Any]]:
        """Fetch historical events for today using History API"""
        try:
            today = datetime.now()
            month = today.strftime("%m")  # Zero-padded month
            day = today.strftime("%d")    # Zero-padded day
            
            # Try History.muffinlabs.com API first
            session = await self.get_session()
            url = f"https://history.muffinlabs.com/date/{month}/{day}"
            
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    events = []
                    
                    # Process events from the API
                    if 'data' in data and 'Events' in data['data']:
                        for event in data['data']['Events'][:3]:  # Get top 3
                            events.append({
                                'year': event.get('year', 'Unknown'),
                                'event': event.get('text', '').strip(),
                                'image': self._get_placeholder_image('history')
                            })
                    
                    if events:
                        return events
            
            # Fallback: Use mock historical events with real years
            return self._get_fallback_history()
            
        except Exception as e:
            logger.error(f"Error fetching history: {str(e)}")
            return self._get_fallback_history()
    
    async def fetch_fun_fact(self) -> Dict[str, Any]:
        """Fetch random fun fact using Useless Facts API"""
        try:
            session = await self.get_session()
            
            # Try Useless Facts API
            url = "https://uselessfacts.jsph.pl/api/v2/facts/random"
            
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    
                    if 'text' in data:
                        return {
                            'fact': data['text'].strip(),
                            'category': 'Random',
                            'illustration': self._get_placeholder_image('fact')
                        }
            
            # Fallback to Numbers API for date facts
            today = datetime.now()
            url = f"http://numbersapi.com/{today.month}/{today.day}/date?json"
            
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    
                    if 'text' in data:
                        return {
                            'fact': data['text'].strip(),
                            'category': 'Date',
                            'illustration': self._get_placeholder_image('date')
                        }
            
            # Final fallback
            return self._get_fallback_fun_fact()
            
        except Exception as e:
            logger.error(f"Error fetching fun fact: {str(e)}")
            return self._get_fallback_fun_fact()
    
    async def fetch_daily_puzzle(self) -> Dict[str, Any]:
        """Fetch daily puzzle using Open Trivia DB"""
        try:
            session = await self.get_session()
            
            # Generate seed based on today's date for consistency
            today = date.today()
            seed = int(today.strftime("%Y%m%d"))
            
            # Use Open Trivia DB with difficulty medium
            url = f"https://opentdb.com/api.php?amount=1&difficulty=medium&type=multiple&encode=url3986"
            
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    
                    if data.get('response_code') == 0 and data.get('results'):
                        result = data['results'][0]
                        
                        # Decode URL-encoded strings
                        question = self._url_decode(result['question'])
                        correct_answer = self._url_decode(result['correct_answer'])
                        incorrect_answers = [self._url_decode(ans) for ans in result['incorrect_answers']]
                        
                        # Shuffle answers and find correct index
                        all_answers = incorrect_answers + [correct_answer]
                        random.seed(seed)  # Consistent shuffle based on date
                        random.shuffle(all_answers)
                        correct_index = all_answers.index(correct_answer)
                        
                        return {
                            'question': question,
                            'options': all_answers,
                            'correctAnswer': correct_index,
                            'hint': f"This is a {result.get('category', 'general')} question.",
                            'timeLimit': 60,
                            'points': 10
                        }
            
            # Fallback puzzle
            return self._get_fallback_puzzle()
            
        except Exception as e:
            logger.error(f"Error fetching puzzle: {str(e)}")
            return self._get_fallback_puzzle()
    
    def _url_decode(self, text: str) -> str:
        """Decode URL-encoded text"""
        import urllib.parse
        return urllib.parse.unquote(text)
    
    def _get_placeholder_image(self, category: str) -> str:
        """Get appropriate Unsplash image for category"""
        images = {
            'history': "https://images.unsplash.com/photo-1495954222046-2c427ecb546d?w=400&h=300&fit=crop",
            'fact': "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=300&fit=crop",
            'date': "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
            'space': "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=400&h=300&fit=crop"
        }
        return images.get(category, images['fact'])
    
    def _get_fallback_history(self) -> List[Dict[str, Any]]:
        """Fallback historical events"""
        today = datetime.now()
        events = [
            {
                'year': '1969',
                'event': 'Apollo 11 mission continues its journey to the moon',
                'image': self._get_placeholder_image('space')
            },
            {
                'year': '1990',
                'event': 'Important scientific discovery announced',
                'image': self._get_placeholder_image('history')
            },
            {
                'year': '2004',
                'event': 'Technology milestone reached',
                'image': self._get_placeholder_image('history')
            }
        ]
        return events
    
    def _get_fallback_fun_fact(self) -> Dict[str, Any]:
        """Fallback fun fact"""
        facts = [
            "Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly edible!",
            "A group of flamingos is called a 'flamboyance'. How fitting for such fabulous birds!",
            "Octopuses have three hearts and blue blood. Two hearts pump blood to the gills, while the third pumps blood to the rest of the body.",
            "The shortest war in history lasted only 38-45 minutes. It was between Britain and Zanzibar in 1896."
        ]
        
        today = datetime.now()
        fact_index = (today.day + today.month) % len(facts)
        
        return {
            'fact': facts[fact_index],
            'category': 'Nature',
            'illustration': self._get_placeholder_image('fact')
        }
    
    def _get_fallback_puzzle(self) -> Dict[str, Any]:
        """Fallback puzzle questions"""
        puzzles = [
            {
                'question': 'Which planet in our solar system has the most moons?',
                'options': ['Jupiter', 'Saturn', 'Neptune', 'Uranus'],
                'correctAnswer': 1,
                'hint': 'This planet is famous for its beautiful ring system.'
            },
            {
                'question': 'What is the largest mammal in the world?',
                'options': ['African Elephant', 'Blue Whale', 'Giraffe', 'Polar Bear'],
                'correctAnswer': 1,
                'hint': 'This creature lives in the ocean.'
            },
            {
                'question': 'Which element has the chemical symbol "Au"?',
                'options': ['Silver', 'Gold', 'Aluminum', 'Argon'],
                'correctAnswer': 1,
                'hint': 'This precious metal has been valued throughout history.'
            },
            {
                'question': 'In which year did the Titanic sink?',
                'options': ['1910', '1912', '1914', '1916'],
                'correctAnswer': 1,
                'hint': 'It happened in the early 20th century.'
            }
        ]
        
        today = datetime.now()
        puzzle_index = (today.day + today.month + today.year) % len(puzzles)
        puzzle = puzzles[puzzle_index].copy()
        puzzle.update({
            'timeLimit': 60,
            'points': 10
        })
        
        return puzzle

# Global instance
external_api_service = ExternalAPIService()