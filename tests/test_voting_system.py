import pytest
from models import Poll, Vote, PollOption, db
from datetime import datetime, timedelta

class TestVotingSystem:
    
    def test_poll_creation(self, client, test_user):
        """Test poll creation functionality."""
        # Login first
        client.post('/auth/login', data={
            'username': 'testuser',
            'password': 'testpass123'
        })
        
        # Create poll
        response = client.post('/polls/create', data={
            'title': 'New Test Poll',
            'description': 'Test poll description',
            'options': ['Option 1', 'Option 2', 'Option 3'],
            'start_time': '2024-01-01 10:00',
            'end_time': '2024-01-02 10:00'
        }, follow_redirects=True)
        
        assert response.status_code == 200
        
        # Check poll created
        poll = Poll.query.filter_by(title='New Test Poll').first()
        assert poll is not None
        assert poll.creator_id == test_user.id
        assert len(poll.options) == 3
    
    def test_voting_functionality(self, client, test_user, test_poll, app_context):
        """Test voting on polls."""
        # Add options to poll
        from models import PollOption
        option1 = PollOption(poll_id=test_poll.id, text='Option 1')
        option2 = PollOption(poll_id=test_poll.id, text='Option 2')
        db.session.add_all([option1, option2])
        db.session.commit()
        
        # Login
        client.post('/auth/login', data={
            'username': 'testuser',
            'password': 'testpass123'
        })
        
        # Vote
        response = client.post(f'/polls/{test_poll.id}/vote', data={
            'option_id': option1.id
        }, follow_redirects=True)
        
        assert response.status_code == 200
        
        # Check vote recorded
        vote = Vote.query.filter_by(user_id=test_user.id, poll_id=test_poll.id).first()
        assert vote is not None
        assert vote.option_id == option1.id
    
    def test_duplicate_voting_prevention(self, client, test_user, test_poll, app_context):
        """Test that users cannot vote twice."""
        # Add options
        from models import PollOption
        option1 = PollOption(poll_id=test_poll.id, text='Option 1')
        db.session.add(option1)
        db.session.commit()
        
        # Login and vote
        client.post('/auth/login', data={
            'username': 'testuser',
            'password': 'testpass123'
        })
        
        client.post(f'/polls/{test_poll.id}/vote', data={
            'option_id': option1.id
        })
        
        # Try to vote again
        response = client.post(f'/polls/{test_poll.id}/vote', data={
            'option_id': option1.id
        }, follow_redirects=True)
        
        assert b'already voted' in response.data.lower()
        
        # Check only one vote exists
        votes = Vote.query.filter_by(user_id=test_user.id, poll_id=test_poll.id).all()
        assert len(votes) == 1
    
    def test_poll_results_display(self, client, test_poll, app_context):
        """Test poll results are displayed correctly."""
        # Add options and votes
        from models import PollOption, User
        option1 = PollOption(poll_id=test_poll.id, text='Option 1')
        option2 = PollOption(poll_id=test_poll.id, text='Option 2')
        db.session.add_all([option1, option2])
        db.session.commit()
        
        # Create additional users and votes
        user2 = User(username='user2', email='user2@example.com', is_verified=True)
        user2.set_password('pass123')
        db.session.add(user2)
        db.session.commit()
        
        vote1 = Vote(user_id=test_poll.creator_id, poll_id=test_poll.id, option_id=option1.id)
        vote2 = Vote(user_id=user2.id, poll_id=test_poll.id, option_id=option1.id)
        db.session.add_all([vote1, vote2])
        db.session.commit()
        
        # View results
        response = client.get(f'/polls/{test_poll.id}/results')
        assert response.status_code == 200
        assert b'Option 1' in response.data
        assert b'2 votes' in response.data or b'66.7%' in response.data