#!/usr/bin/env python3
"""
Simple test script to verify the Kirana Store system is working properly
"""

import requests
import json
import time

def test_backend():
    """Test backend API endpoints"""
    print("🔧 Testing Backend API...")
    
    base_url = "http://localhost:8000/api"
    
    tests = [
        ("Products", f"{base_url}/products/"),
        ("Categories", f"{base_url}/categories/"),
        ("Units", f"{base_url}/units/"),
        ("Dashboard Stats", f"{base_url}/dashboard/stats/"),
    ]
    
    results = []
    
    for name, url in tests:
        try:
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                data = response.json()
                count = len(data.get('results', [])) if 'results' in data else len(data) if isinstance(data, list) else 'OK'
                results.append(f"  ✅ {name}: {count} items")
            else:
                results.append(f"  ❌ {name}: HTTP {response.status_code}")
        except Exception as e:
            results.append(f"  ❌ {name}: {str(e)}")
    
    return results

def test_frontend():
    """Test frontend server"""
    print("🌐 Testing Frontend Server...")
    
    try:
        response = requests.get("http://localhost:5173", timeout=5)
        if response.status_code == 200:
            return ["  ✅ Frontend server is running"]
        else:
            return [f"  ❌ Frontend server returned HTTP {response.status_code}"]
    except Exception as e:
        return [f"  ❌ Frontend server: {str(e)}"]

def main():
    print("🚀 Kirana Store System Test")
    print("=" * 40)
    
    # Test backend
    backend_results = test_backend()
    for result in backend_results:
        print(result)
    
    print()
    
    # Test frontend
    frontend_results = test_frontend()
    for result in frontend_results:
        print(result)
    
    print()
    print("📋 Test Summary:")
    
    all_results = backend_results + frontend_results
    success_count = len([r for r in all_results if "✅" in r])
    total_count = len(all_results)
    
    print(f"  Passed: {success_count}/{total_count}")
    
    if success_count == total_count:
        print("  🎉 All tests passed! System is working properly.")
        print()
        print("🌐 Access URLs:")
        print("  Frontend: http://localhost:5173")
        print("  Backend:  http://localhost:8000")
        print("  Admin:    http://localhost:8000/admin/")
        print("  Login:    admin / admin123")
    else:
        print("  ⚠️  Some tests failed. Please check the logs.")
        print()
        print("💡 Troubleshooting:")
        print("  1. Make sure both servers are running")
        print("  2. Check backend.log and frontend.log for errors")
        print("  3. Try restarting with ./run_kirana_app.sh")

if __name__ == "__main__":
    main()