import pytest
import os
import tempfile
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from app import create_app
from models import db, User, Poll, Vote
from datetime import datetime, timedelta
import threading
import time

@pytest.fixture(scope="session")
def test_app():
    """Create test application instance."""
    db_fd, db_path = tempfile.mkstemp()
    
    app = create_app({
        'TESTING': True,
        'SQLALCHEMY_DATABASE_URI': f'sqlite:///{db_path}',
        'SECRET_KEY': 'test-secret-key',
        'WTF_CSRF_ENABLED': False,
        'MAIL_SUPPRESS_SEND': True,
        'SERVER_NAME': 'localhost:5000'
    })
    
    with app.app_context():
        db.create_all()
        yield app
        
    os.close(db_fd)
    os.unlink(db_path)

@pytest.fixture
def client(test_app):
    """Create test client."""
    return test_app.test_client()

@pytest.fixture
def app_context(test_app):
    """Create application context."""
    with test_app.app_context():
        yield test_app

@pytest.fixture(scope="session")
def driver():
    """Create Selenium WebDriver."""
    chrome_options = Options()
    chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    
    driver = webdriver.Chrome(options=chrome_options)
    driver.implicitly_wait(10)
    yield driver
    driver.quit()

@pytest.fixture
def live_server(test_app):
    """Start live server for Selenium tests."""
    server_thread = threading.Thread(
        target=test_app.run,
        kwargs={'host': '127.0.0.1', 'port': 5000, 'debug': False, 'use_reloader': False}
    )
    server_thread.daemon = True
    server_thread.start()
    time.sleep(1)  # Give server time to start
    yield 'http://127.0.0.1:5000'

@pytest.fixture
def test_user(app_context):
    """Create test user."""
    user = User(
        username='testuser',
        email='test@example.com',
        is_verified=True
    )
    user.set_password('testpass123')
    db.session.add(user)
    db.session.commit()
    return user

@pytest.fixture
def test_poll(app_context, test_user):
    """Create test poll."""
    poll = Poll(
        title='Test Poll',
        description='Test Description',
        creator_id=test_user.id,
        start_time=datetime.utcnow(),
        end_time=datetime.utcnow() + timedelta(days=1),
        is_active=True
    )
    db.session.add(poll)
    db.session.commit()
    return poll