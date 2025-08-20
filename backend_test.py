#!/usr/bin/env python3
"""
Daily Dose Backend API Testing Suite
Tests all backend endpoints including external API integrations and authentication
"""

import asyncio
import aiohttp
import json
import time
from typing import Dict, Any, List
import os
from pathlib import Path

# Load environment variables
from dotenv import load_dotenv
load_dotenv(Path(__file__).parent / 'frontend' / '.env')

# Get backend URL from environment
BACKEND_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://dailydose-app.preview.emergentagent.com')
API_BASE_URL = f"{BACKEND_URL}/api"

class DailyDoseAPITester:
    def __init__(self):
        self.session = None
        self.test_results = []
        self.dev_token = "development_token"
        
    async def setup(self):
        """Setup test session"""
        timeout = aiohttp.ClientTimeout(total=30)
        self.session = aiohttp.ClientSession(timeout=timeout)
        
    async def cleanup(self):
        """Cleanup test session"""
        if self.session:
            await self.session.close()
    
    def log_test(self, test_name: str, success: bool, details: str = "", response_time: float = 0):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        self.test_results.append({
            'test': test_name,
            'status': status,
            'success': success,
            'details': details,
            'response_time': response_time
        })
        print(f"{status} {test_name} ({response_time:.2f}s)")
        if details:
            print(f"    Details: {details}")
    
    async def test_api_endpoint(self, method: str, endpoint: str, headers: Dict = None, 
                               data: Dict = None, expected_status: int = 200) -> Dict[str, Any]:
        """Generic API endpoint tester"""
        url = f"{API_BASE_URL}{endpoint}"
        start_time = time.time()
        
        try:
            if method.upper() == 'GET':
                async with self.session.get(url, headers=headers) as response:
                    response_time = time.time() - start_time
                    response_data = await response.json()
                    return {
                        'status': response.status,
                        'data': response_data,
                        'response_time': response_time,
                        'headers': dict(response.headers)
                    }
            elif method.upper() == 'POST':
                async with self.session.post(url, headers=headers, json=data) as response:
                    response_time = time.time() - start_time
                    response_data = await response.json()
                    return {
                        'status': response.status,
                        'data': response_data,
                        'response_time': response_time,
                        'headers': dict(response.headers)
                    }
            elif method.upper() == 'PUT':
                async with self.session.put(url, headers=headers, json=data) as response:
                    response_time = time.time() - start_time
                    response_data = await response.json()
                    return {
                        'status': response.status,
                        'data': response_data,
                        'response_time': response_time,
                        'headers': dict(response.headers)
                    }
        except Exception as e:
            response_time = time.time() - start_time
            return {
                'status': 0,
                'error': str(e),
                'response_time': response_time
            }
    
    async def test_root_endpoint(self):
        """Test root API endpoint"""
        result = await self.test_api_endpoint('GET', '/')
        
        if result['status'] == 200:
            data = result['data']
            success = (
                'message' in data and 
                'version' in data and
                data['message'] == "Daily Dose API is running"
            )
            details = f"Message: {data.get('message', 'N/A')}, Version: {data.get('version', 'N/A')}"
        else:
            success = False
            details = f"Status: {result['status']}, Error: {result.get('error', 'Unknown')}"
        
        self.log_test("Root API Endpoint", success, details, result['response_time'])
        return success
    
    async def test_history_api(self):
        """Test /api/content/history endpoint"""
        result = await self.test_api_endpoint('GET', '/content/history')
        
        if result['status'] == 200:
            data = result['data']
            success = (
                'success' in data and 
                data['success'] == True and
                'data' in data and
                isinstance(data['data'], list) and
                len(data['data']) > 0
            )
            
            if success:
                # Validate structure of history events
                first_event = data['data'][0]
                has_required_fields = all(field in first_event for field in ['year', 'event'])
                details = f"Found {len(data['data'])} historical events. First event: {first_event.get('year', 'N/A')} - {first_event.get('event', 'N/A')[:50]}..."
                success = success and has_required_fields
            else:
                details = f"Invalid response structure: {data}"
        else:
            success = False
            details = f"Status: {result['status']}, Error: {result.get('error', 'Unknown')}"
        
        self.log_test("History API Integration", success, details, result['response_time'])
        return success
    
    async def test_fun_fact_api(self):
        """Test /api/content/fun-fact endpoint"""
        result = await self.test_api_endpoint('GET', '/content/fun-fact')
        
        if result['status'] == 200:
            data = result['data']
            success = (
                'success' in data and 
                data['success'] == True and
                'data' in data and
                'fact' in data['data']
            )
            
            if success:
                fact_data = data['data']
                has_required_fields = 'fact' in fact_data and 'category' in fact_data
                details = f"Fact: {fact_data.get('fact', 'N/A')[:100]}..."
                success = success and has_required_fields
            else:
                details = f"Invalid response structure: {data}"
        else:
            success = False
            details = f"Status: {result['status']}, Error: {result.get('error', 'Unknown')}"
        
        self.log_test("Fun Fact API Integration", success, details, result['response_time'])
        return success
    
    async def test_puzzle_api(self):
        """Test /api/content/puzzle endpoint"""
        result = await self.test_api_endpoint('GET', '/content/puzzle')
        
        if result['status'] == 200:
            data = result['data']
            success = (
                'success' in data and 
                data['success'] == True and
                'data' in data
            )
            
            if success:
                puzzle_data = data['data']
                required_fields = ['question', 'options', 'correctAnswer', 'timeLimit', 'points']
                has_required_fields = all(field in puzzle_data for field in required_fields)
                
                # Validate options structure
                options_valid = (
                    isinstance(puzzle_data.get('options'), list) and
                    len(puzzle_data.get('options', [])) >= 2 and
                    isinstance(puzzle_data.get('correctAnswer'), int) and
                    0 <= puzzle_data.get('correctAnswer', -1) < len(puzzle_data.get('options', []))
                )
                
                details = f"Question: {puzzle_data.get('question', 'N/A')[:50]}..., Options: {len(puzzle_data.get('options', []))}, Correct: {puzzle_data.get('correctAnswer', 'N/A')}"
                success = success and has_required_fields and options_valid
            else:
                details = f"Invalid response structure: {data}"
        else:
            success = False
            details = f"Status: {result['status']}, Error: {result.get('error', 'Unknown')}"
        
        self.log_test("Puzzle API Integration (Open Trivia DB)", success, details, result['response_time'])
        return success
    
    async def test_leaderboard_api(self):
        """Test /api/leaderboard/today endpoint"""
        result = await self.test_api_endpoint('GET', '/leaderboard/today')
        
        if result['status'] == 200:
            data = result['data']
            success = (
                'success' in data and 
                data['success'] == True and
                'data' in data and
                isinstance(data['data'], list)
            )
            
            if success and len(data['data']) > 0:
                # Validate leaderboard entry structure
                first_entry = data['data'][0]
                has_required_fields = all(field in first_entry for field in ['name', 'score', 'rank'])
                details = f"Found {len(data['data'])} leaderboard entries. Top player: {first_entry.get('name', 'N/A')} with {first_entry.get('score', 'N/A')} points"
                success = success and has_required_fields
            else:
                details = f"Leaderboard returned {len(data.get('data', []))} entries (empty is OK for new system)"
        else:
            success = False
            details = f"Status: {result['status']}, Error: {result.get('error', 'Unknown')}"
        
        self.log_test("Leaderboard API", success, details, result['response_time'])
        return success
    
    async def test_auth_protected_endpoint(self):
        """Test protected endpoint with development token"""
        headers = {'Authorization': f'Bearer {self.dev_token}'}
        result = await self.test_api_endpoint('GET', '/users/profile', headers=headers)
        
        if result['status'] == 200:
            data = result['data']
            success = (
                'success' in data and 
                data['success'] == True and
                'data' in data
            )
            details = f"User profile retrieved successfully: {data.get('data', {}).get('displayName', 'N/A')}"
        else:
            success = False
            details = f"Status: {result['status']}, Error: {result.get('error', 'Unknown')}"
        
        self.log_test("Authentication with Development Token", success, details, result['response_time'])
        return success
    
    async def test_auth_invalid_token(self):
        """Test protected endpoint with invalid token"""
        headers = {'Authorization': 'Bearer invalid_token_12345'}
        result = await self.test_api_endpoint('GET', '/users/profile', headers=headers)
        
        # Should return 401 for invalid token
        success = result['status'] == 401
        details = f"Status: {result['status']} (expected 401 for invalid token)"
        
        self.log_test("Authentication with Invalid Token", success, details, result['response_time'])
        return success
    
    async def test_auth_no_token(self):
        """Test protected endpoint without token"""
        result = await self.test_api_endpoint('GET', '/users/profile')
        
        # Should return 403 or 401 for missing token
        success = result['status'] in [401, 403, 422]  # 422 is also acceptable for missing auth
        details = f"Status: {result['status']} (expected 401/403/422 for missing token)"
        
        self.log_test("Authentication without Token", success, details, result['response_time'])
        return success
    
    async def test_user_creation(self):
        """Test user creation endpoint"""
        headers = {'Authorization': f'Bearer {self.dev_token}'}
        user_data = {
            'name': 'Test User',
            'email': 'test@example.com',
            'authType': 'guest'
        }
        
        result = await self.test_api_endpoint('POST', '/auth/user', headers=headers, data=user_data)
        
        if result['status'] == 200:
            data = result['data']
            success = (
                'success' in data and 
                data['success'] == True and
                'data' in data
            )
            user_profile = data.get('data', {})
            details = f"User created/retrieved: {user_profile.get('displayName', 'N/A')}, Streak: {user_profile.get('streakCount', 'N/A')}"
        else:
            success = False
            details = f"Status: {result['status']}, Error: {result.get('error', 'Unknown')}"
        
        self.log_test("User Creation/Retrieval", success, details, result['response_time'])
        return success
    
    async def test_score_submission(self):
        """Test puzzle score submission"""
        headers = {'Authorization': f'Bearer {self.dev_token}'}
        score_data = {
            'score': 85,
            'timeToComplete': 45,
            'hintsUsed': 1
        }
        
        result = await self.test_api_endpoint('POST', '/puzzle/submit', headers=headers, data=score_data)
        
        if result['status'] == 200:
            data = result['data']
            success = (
                'success' in data and 
                data['success'] == True and
                'message' in data
            )
            details = f"Score submitted: {score_data['score']} points in {score_data['timeToComplete']}s"
        else:
            success = False
            details = f"Status: {result['status']}, Error: {result.get('error', 'Unknown')}"
        
        self.log_test("Score Submission", success, details, result['response_time'])
        return success
    
    async def test_cors_headers(self):
        """Test CORS headers are properly set"""
        result = await self.test_api_endpoint('GET', '/')
        
        if result['status'] == 200:
            headers = result['headers']
            has_cors = (
                'access-control-allow-origin' in headers or
                'Access-Control-Allow-Origin' in headers
            )
            cors_value = headers.get('access-control-allow-origin', headers.get('Access-Control-Allow-Origin', 'Not found'))
            success = has_cors
            details = f"CORS header present: {has_cors}, Value: {cors_value}"
        else:
            success = False
            details = f"Could not test CORS - API not responding: {result['status']}"
        
        self.log_test("CORS Headers Configuration", success, details, result['response_time'])
        return success
    
    async def test_response_times(self):
        """Test that all endpoints respond within 5 seconds"""
        endpoints = [
            ('GET', '/'),
            ('GET', '/content/history'),
            ('GET', '/content/fun-fact'),
            ('GET', '/content/puzzle'),
            ('GET', '/leaderboard/today')
        ]
        
        slow_endpoints = []
        total_time = 0
        
        for method, endpoint in endpoints:
            result = await self.test_api_endpoint(method, endpoint)
            response_time = result['response_time']
            total_time += response_time
            
            if response_time > 5.0:
                slow_endpoints.append(f"{endpoint} ({response_time:.2f}s)")
        
        success = len(slow_endpoints) == 0
        avg_time = total_time / len(endpoints)
        
        if success:
            details = f"All endpoints respond within 5s. Average: {avg_time:.2f}s"
        else:
            details = f"Slow endpoints: {', '.join(slow_endpoints)}. Average: {avg_time:.2f}s"
        
        self.log_test("Response Time Performance", success, details, avg_time)
        return success
    
    async def run_all_tests(self):
        """Run all tests"""
        print("🚀 Starting Daily Dose Backend API Tests")
        print(f"📍 Testing against: {API_BASE_URL}")
        print("=" * 60)
        
        await self.setup()
        
        try:
            # Test basic connectivity
            await self.test_root_endpoint()
            
            # Test public endpoints (Free APIs Integration)
            await self.test_history_api()
            await self.test_fun_fact_api()
            await self.test_puzzle_api()
            await self.test_leaderboard_api()
            
            # Test authentication
            await self.test_auth_protected_endpoint()
            await self.test_auth_invalid_token()
            await self.test_auth_no_token()
            
            # Test protected functionality
            await self.test_user_creation()
            await self.test_score_submission()
            
            # Test infrastructure
            await self.test_cors_headers()
            await self.test_response_times()
            
        finally:
            await self.cleanup()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        for result in self.test_results:
            print(f"{result['status']} {result['test']}")
            if result['details']:
                print(f"    {result['details']}")
        
        print(f"\n🎯 Results: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed! Backend API is working correctly.")
            return True
        else:
            print(f"⚠️  {total - passed} tests failed. Check the details above.")
            return False

async def main():
    """Main test runner"""
    tester = DailyDoseAPITester()
    success = await tester.run_all_tests()
    return success

if __name__ == "__main__":
    success = asyncio.run(main())
    exit(0 if success else 1)