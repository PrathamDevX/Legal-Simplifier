#!/usr/bin/env python3
"""
Simple test script for the Legal Document Simplifier API.
Run this to test the backend functionality.
"""

import requests
import json
import os
from pathlib import Path

API_BASE_URL = "http://localhost:8000"

def test_health():
    """Test the health endpoint."""
    print("🔍 Testing health endpoint...")
    try:
        response = requests.get(f"{API_BASE_URL}/health")
        if response.status_code == 200:
            print("✅ Health check passed")
            print(f"Response: {response.json()}")
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to backend. Is the server running?")
        return False

def test_simplify_text():
    """Test document simplification with sample text."""
    print("\n🔍 Testing document simplification with sample text...")
    
    sample_text = """
    This Agreement ("Agreement") is entered into on this date between Party A and Party B.
    Party A agrees to provide services as described in Schedule A.
    Party B agrees to pay Party A the sum of $10,000 within 30 days of invoice receipt.
    Either party may terminate this agreement with 30 days written notice.
    This agreement shall be governed by the laws of the State of California.
    """
    
    try:
        data = {"text": sample_text}
        response = requests.post(f"{API_BASE_URL}/simplify", data=data)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Document simplification successful")
            print(f"Purpose: {result.get('purpose', 'N/A')}")
            print(f"Responsibilities found: {len(result.get('responsibilities', {}))}")
            print(f"Risky clauses found: {len(result.get('riskyClauses', []))}")
            return True
        else:
            print(f"❌ Document simplification failed: {response.status_code}")
            print(f"Error: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Error testing simplification: {e}")
        return False

def test_ask_question():
    """Test the Q&A functionality."""
    print("\n🔍 Testing Q&A functionality...")
    
    sample_text = "This is a sample legal document about a service agreement."
    question = "What is this document about?"
    
    try:
        data = {
            "question": question,
            "document_text": sample_text
        }
        response = requests.post(f"{API_BASE_URL}/ask", data=data)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Q&A test successful")
            print(f"Answer: {result.get('answer', 'N/A')}")
            return True
        else:
            print(f"❌ Q&A test failed: {response.status_code}")
            print(f"Error: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Error testing Q&A: {e}")
        return False

def main():
    """Run all tests."""
    print("🧪 Legal Document Simplifier API Tests")
    print("=" * 50)
    
    # Check if backend is running
    if not test_health():
        print("\n❌ Backend is not running. Please start it first:")
        print("   python start_backend.py")
        return
    
    # Run tests
    tests_passed = 0
    total_tests = 3
    
    if test_health():
        tests_passed += 1
    
    if test_simplify_text():
        tests_passed += 1
    
    if test_ask_question():
        tests_passed += 1
    
    # Summary
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("🎉 All tests passed! Backend is working correctly.")
    else:
        print("⚠️  Some tests failed. Check the errors above.")

if __name__ == "__main__":
    main()
