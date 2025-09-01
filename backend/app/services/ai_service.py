# backend/app/services/ai_service.py

import google.generativeai as genai
import cohere
import anthropic
from app.config import settings
import logging
import time
from typing import Optional, Dict, Any
import asyncio

# Configure logging
logger = logging.getLogger(__name__)

# --- Client Initialization ---
gemini_keys = [key.strip() for key in settings.GEMINI_API_KEYS.split(',')] if settings.GEMINI_API_KEYS else []
cohere_client = cohere.Client(settings.COHERE_API_KEY) if settings.COHERE_API_KEY else None
anthropic_client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY) if settings.ANTHROPIC_API_KEY else None

# --- Global State for Key Rotation ---
current_gemini_key_index = 0
service_health = {
    "gemini": {"status": "unknown", "last_error": None, "last_success": None},
    "cohere": {"status": "unknown", "last_error": None, "last_success": None},
    "anthropic": {"status": "unknown", "last_error": None, "last_success": None}
}

def _update_service_health(service: str, success: bool, error: Optional[str] = None):
    """Update service health status."""
    if success:
        service_health[service]["status"] = "healthy"
        service_health[service]["last_success"] = time.time()
        service_health[service]["last_error"] = None
    else:
        service_health[service]["status"] = "unhealthy"
        service_health[service]["last_error"] = error
        service_health[service]["last_success"] = None

def _try_gemini(prompt: str) -> Optional[str]:
    """Attempts to get a response from Gemini, rotating keys on failure."""
    global current_gemini_key_index
    
    if not gemini_keys:
        logger.warning("No Gemini API keys configured")
        _update_service_health("gemini", False, "No API keys configured")
        return None

    start_index = current_gemini_key_index
    max_attempts = len(gemini_keys)
    
    for attempt in range(max_attempts):
        try:
            key_to_try = gemini_keys[current_gemini_key_index]
            if not key_to_try:
                current_gemini_key_index = (current_gemini_key_index + 1) % len(gemini_keys)
                continue
                
            genai.configure(api_key=key_to_try)
            model = genai.GenerativeModel('gemini-1.5-flash-latest')
            
            # Add safety timeout
            response = model.generate_content(prompt, timeout=30)
            
            if response and response.text:
                _update_service_health("gemini", True)
                return response.text
            else:
                raise ValueError("Empty response from Gemini")
                
        except Exception as e:
            error_msg = f"Gemini key at index {current_gemini_key_index} failed: {str(e)}"
            logger.warning(error_msg)
            _update_service_health("gemini", False, str(e))
            
            current_gemini_key_index = (current_gemini_key_index + 1) % len(gemini_keys)
            
            if current_gemini_key_index == start_index:
                logger.error("All Gemini keys failed")
                break
    
    return None

def _try_cohere(prompt: str) -> Optional[str]:
    """Gets a response from Cohere."""
    if not cohere_client:
        logger.warning("Cohere client not configured")
        _update_service_health("cohere", False, "Client not configured")
        return None
        
    try:
        response = cohere_client.chat(
            message=prompt, 
            model="command-r",
            temperature=0.7,
            max_tokens=1024
        )
        
        if response and response.text:
            _update_service_health("cohere", True)
            return response.text
        else:
            raise ValueError("Empty response from Cohere")
            
    except Exception as e:
        error_msg = f"Cohere API failed: {str(e)}"
        logger.warning(error_msg)
        _update_service_health("cohere", False, str(e))
        return None

def _try_anthropic(prompt: str) -> Optional[str]:
    """Gets a response from Anthropic (Claude)."""
    if not anthropic_client:
        logger.warning("Anthropic client not configured")
        _update_service_health("anthropic", False, "Client not configured")
        return None
        
    try:
        message = anthropic_client.messages.create(
            model="claude-3-haiku-20240307",
            max_tokens=1024,
            temperature=0.7,
            messages=[{"role": "user", "content": prompt}]
        )
        
        if message and message.content and len(message.content) > 0:
            _update_service_health("anthropic", True)
            return message.content[0].text
        else:
            raise ValueError("Empty response from Anthropic")
            
    except Exception as e:
        error_msg = f"Anthropic API failed: {str(e)}"
        logger.warning(error_msg)
        _update_service_health("anthropic", False, str(e))
        return None

# --- Unified Generation Function ---
def generate_ai_response(prompt: str) -> str:
    """
    Tries to generate a response using a prioritized list of AI services.
    Returns a fallback message if all services fail.
    """
    if not prompt or not prompt.strip():
        return "I'm sorry, I didn't receive any input. Could you please try again?"
    
    # Prioritized list of generation functions
    service_fallbacks = [
        ("gemini", _try_gemini),
        ("cohere", _try_cohere), 
        ("anthropic", _try_anthropic)
    ]

    for service_name, service_func in service_fallbacks:
        try:
            logger.info(f"Attempting to get response from {service_name}")
            response = service_func(prompt)
            
            if response:
                logger.info(f"Successfully got response from {service_name}")
                return response
            else:
                logger.warning(f"Empty response from {service_name}")
                
        except Exception as e:
            logger.error(f"Unexpected error with {service_name}: {str(e)}")
            _update_service_health(service_name, False, str(e))
            continue
    
    # If all services fail, return a helpful error message
    logger.error("All AI services failed")
    return "I'm sorry, I'm currently experiencing technical difficulties. Please try again in a few moments. If the problem persists, please check your internet connection and try again."

def get_service_health() -> Dict[str, Any]:
    """Get the health status of all AI services."""
    return service_health.copy()

def is_service_available(service_name: str) -> bool:
    """Check if a specific service is available."""
    if service_name not in service_health:
        return False
    
    health = service_health[service_name]
    if health["status"] == "healthy":
        return True
    
    # Consider service available if last success was within 5 minutes
    if health["last_success"] and (time.time() - health["last_success"]) < 300:
        return True
    
    return False
