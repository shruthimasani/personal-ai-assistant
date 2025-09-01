#!/usr/bin/env python3
"""
Startup script to ensure all required services are running.
This script checks Redis, MongoDB, and starts the Celery worker if needed.
"""

import subprocess
import sys
import time
import os
from pathlib import Path

def check_service(service_name, check_command):
    """Check if a service is running."""
    try:
        result = subprocess.run(check_command, shell=True, capture_output=True, text=True)
        return result.returncode == 0
    except Exception:
        return False

def start_redis():
    """Start Redis server if not running."""
    if check_service("Redis", "redis-cli ping"):
        print("✅ Redis is already running")
        return True
    
    print("🔄 Starting Redis server...")
    try:
        # Try to start Redis
        subprocess.Popen(["redis-server"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(2)  # Wait for Redis to start
        
        if check_service("Redis", "redis-cli ping"):
            print("✅ Redis started successfully")
            return True
        else:
            print("❌ Failed to start Redis")
            return False
    except FileNotFoundError:
        print("❌ Redis not found. Please install Redis:")
        print("   Windows: Download from https://redis.io/download")
        print("   macOS: brew install redis")
        print("   Linux: sudo apt-get install redis-server")
        return False

def check_mongodb():
    """Check MongoDB connection."""
    try:
        from app.database import db_client
        db_client.client.server_info()
        print("✅ MongoDB connection successful")
        return True
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        print("Please ensure MongoDB is running and accessible")
        return False

def start_celery_worker():
    """Start Celery worker in background."""
    print("🔄 Starting Celery worker...")
    try:
        # Start Celery worker in background
        celery_cmd = [
            sys.executable, "-m", "celery", 
            "-A", "app.celery_worker", 
            "worker", 
            "--loglevel=info",
            "--concurrency=1"
        ]
        
        # Use different approach for Windows
        if os.name == 'nt':  # Windows
            subprocess.Popen(celery_cmd, 
                           stdout=subprocess.DEVNULL, 
                           stderr=subprocess.DEVNULL,
                           creationflags=subprocess.CREATE_NEW_CONSOLE)
        else:  # Unix/Linux/macOS
            subprocess.Popen(celery_cmd, 
                           stdout=subprocess.DEVNULL, 
                           stderr=subprocess.DEVNULL)
        
        time.sleep(3)  # Wait for worker to start
        print("✅ Celery worker started")
        return True
    except Exception as e:
        print(f"❌ Failed to start Celery worker: {e}")
        return False

def test_celery():
    """Test if Celery is working."""
    try:
        from app.celery_worker import test_celery_connection
        result = test_celery_connection.delay()
        result.get(timeout=5)
        print("✅ Celery is working properly")
        return True
    except Exception as e:
        print(f"❌ Celery test failed: {e}")
        return False

def main():
    """Main startup function."""
    print("🚀 Starting Personal AI Assistant Services...")
    print("=" * 60)
    
    # Check and start Redis
    if not start_redis():
        print("\n❌ Cannot proceed without Redis")
        return False
    
    # Check MongoDB
    if not check_mongodb():
        print("\n❌ Cannot proceed without MongoDB")
        return False
    
    # Start Celery worker
    if not start_celery_worker():
        print("\n⚠️  Celery worker failed to start, but continuing...")
    
    # Test Celery
    if not test_celery():
        print("\n⚠️  Celery is not working properly")
        print("You can start it manually with:")
        print("   celery -A app.celery_worker worker --loglevel=info")
    
    print("\n" + "=" * 60)
    print("🎉 Services are ready!")
    print("\nTo start the FastAPI server, run:")
    print("   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000")
    print("\nTo start Celery worker manually (if needed):")
    print("   celery -A app.celery_worker worker --loglevel=info")
    
    return True

if __name__ == "__main__":
    success = main()
    if not success:
        sys.exit(1)
