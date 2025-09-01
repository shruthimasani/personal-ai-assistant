# backend/app/celery_worker.py

from celery import Celery
import smtplib
from email.mime.text import MIMEText
from app.config import settings # Import the application settings
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configure Celery with better error handling
celery_app = Celery(
    "tasks",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/0",
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
)

# Celery configuration
celery_app.conf.update(
    task_routes={
        'send_reminder_email': {'queue': 'email_queue'},
    },
    task_default_queue='default',
    task_default_exchange='default',
    task_default_routing_key='default',
    worker_prefetch_multiplier=1,
    task_acks_late=True,
    worker_disable_rate_limits=False,
)

@celery_app.task(
    bind=True,
    name="send_reminder_email",
    autoretry_for=(smtplib.SMTPException, ConnectionError, TimeoutError),
    retry_kwargs={'max_retries': 3, 'countdown': 60},
    retry_backoff=True,
    retry_jitter=True
)
def send_reminder_email(self, recipient_email: str, task_content: str):
    """
    A Celery task that sends a reminder email using a secure connection.
    Includes automatic retries on failure and detailed logging.
    """
    logger.info(f"TASK RECEIVED: Attempting to send reminder for '{task_content}' to {recipient_email}")

    try:
        subject = f"🎯 Maya Task Reminder: {task_content}"
        body = f"""
Hello!

This is a friendly reminder for your scheduled task:

📝 Task: {task_content}

⏰ This task is due now or overdue.

Best regards,
Maya AI Assistant
        """
        
        msg = MIMEText(body)
        msg['Subject'] = subject
        msg['From'] = settings.MAIL_FROM
        msg['To'] = recipient_email

        # Use a secure connection with SMTP_SSL for Gmail on port 465
        with smtplib.SMTP_SSL(settings.MAIL_SERVER, 465) as server:
            server.login(settings.MAIL_USERNAME, settings.MAIL_PASSWORD)
            server.send_message(msg)
        
        logger.info(f"TASK SUCCEEDED: Reminder email sent to {recipient_email} for task: '{task_content}'")
        return f"Email sent successfully to {recipient_email}"
        
    except smtplib.SMTPAuthenticationError as e:
        logger.error(f"SMTP Authentication failed: {e}")
        raise self.retry(exc=e, countdown=120)  # Retry after 2 minutes
    except smtplib.SMTPRecipientsRefused as e:
        logger.error(f"Recipient refused: {e}")
        return f"Failed to send email: Recipient refused"
    except smtplib.SMTPServerDisconnected as e:
        logger.error(f"SMTP Server disconnected: {e}")
        raise self.retry(exc=e, countdown=60)
    except smtplib.SMTPException as e:
        logger.error(f"SMTP Error: {e}")
        raise self.retry(exc=e, countdown=60)
    except Exception as e:
        logger.error(f"Unexpected error sending email: {e}")
        raise self.retry(exc=e, countdown=120)

@celery_app.task(name="test_celery_connection")
def test_celery_connection():
    """Test task to verify Celery is working properly."""
    logger.info("Celery connection test successful")
    return "Celery is working!"

# Optional: Add more task types for different reminders
@celery_app.task(
    bind=True,
    name="send_daily_digest",
    autoretry_for=(smtplib.SMTPException,),
    retry_kwargs={'max_retries': 2, 'countdown': 300}
)
def send_daily_digest(self, recipient_email: str, tasks_summary: str):
    """Send daily task digest email."""
    try:
        subject = "📊 Maya Daily Task Digest"
        body = f"""
Hello!

Here's your daily task summary:

{tasks_summary}

Keep up the great work!
Maya AI Assistant
        """
        
        msg = MIMEText(body)
        msg['Subject'] = subject
        msg['From'] = settings.MAIL_FROM
        msg['To'] = recipient_email

        with smtplib.SMTP_SSL(settings.MAIL_SERVER, 465) as server:
            server.login(settings.MAIL_USERNAME, settings.MAIL_PASSWORD)
            server.send_message(msg)
        
        logger.info(f"Daily digest sent to {recipient_email}")
        return f"Daily digest sent successfully to {recipient_email}"
        
    except Exception as e:
        logger.error(f"Failed to send daily digest: {e}")
        raise self.retry(exc=e, countdown=300)
