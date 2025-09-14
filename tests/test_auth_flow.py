import pytest
from models import User, db
from flask import url_for
import re

class TestAuthenticationFlow:
    
    def test_user_registration_flow(self, client, app_context):
        """Test complete user registration process."""
        # Register new user
        response = client.post('/auth/register', data={
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'password123',
            'confirm_password': 'password123'
        }, follow_redirects=True)
        
        assert response.status_code == 200
        assert b'Registration successful' in response.data
        
        # Check user created but not verified
        user = User.query.filter_by(username='newuser').first()
        assert user is not None
        assert not user.is_verified
        assert user.verification_token is not None
        
        # Verify email
        response = client.get(f'/auth/verify/{user.verification_token}')
        assert response.status_code == 302
        
        # Check user is now verified
        db.session.refresh(user)
        assert user.is_verified
        assert user.verification_token is None
    
    def test_login_logout_flow(self, client, test_user):
        """Test login and logout functionality."""
        # Login
        response = client.post('/auth/login', data={
            'username': 'testuser',
            'password': 'testpass123'
        }, follow_redirects=True)
        
        assert response.status_code == 200
        assert b'Welcome' in response.data
        
        # Check session
        with client.session_transaction() as sess:
            assert 'user_id' in sess
        
        # Logout
        response = client.get('/auth/logout', follow_redirects=True)
        assert response.status_code == 200
        
        # Check session cleared
        with client.session_transaction() as sess:
            assert 'user_id' not in sess
    
    def test_password_reset_flow(self, client, test_user, app_context):
        """Test password reset functionality."""
        # Request password reset
        response = client.post('/auth/forgot-password', data={
            'email': 'test@example.com'
        }, follow_redirects=True)
        
        assert response.status_code == 200
        assert b'Password reset email sent' in response.data
        
        # Check reset token created
        db.session.refresh(test_user)
        assert test_user.reset_token is not None
        
        # Reset password
        response = client.post(f'/auth/reset-password/{test_user.reset_token}', data={
            'password': 'newpassword123',
            'confirm_password': 'newpassword123'
        }, follow_redirects=True)
        
        assert response.status_code == 200
        
        # Test login with new password
        response = client.post('/auth/login', data={
            'username': 'testuser',
            'password': 'newpassword123'
        }, follow_redirects=True)
        
        assert response.status_code == 200
        assert b'Welcome' in response.data
    
    def test_authentication_required(self, client):
        """Test protected routes require authentication."""
        protected_routes = [
            '/polls/create',
            '/polls/1/vote',
            '/profile'
        ]
        
        for route in protected_routes:
            response = client.get(route)
            assert response.status_code == 302  # Redirect to login