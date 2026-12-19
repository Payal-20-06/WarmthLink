from app.db.session import get_db
from app.models.models import User, Notification
from app.core.security import hash_password


def register(client, role='donor', email='donor@example.com'):
    return client.post('/api/auth/register', json={
        'name': 'Test User', 'email': email, 'password': 'StrongPass123!', 'role': role,
        'organization': 'Test Org' if role == 'ngo' else None, 'location': 'Bhopal'
    })


def test_register_login_me_and_logout_revokes_token(client):
    response = register(client)
    assert response.status_code == 201
    login = client.post('/api/auth/login', json={'email': 'donor@example.com', 'password': 'StrongPass123!'})
    assert login.status_code == 200
    token = login.json()['data']['access_token']
    headers = {'Authorization': f'Bearer {token}'}
    assert client.get('/api/auth/me', headers=headers).status_code == 200
    assert client.post('/api/auth/logout', headers=headers).status_code == 200
    assert client.get('/api/auth/me', headers=headers).status_code == 401


def test_invalid_password_is_rejected(client):
    register(client)
    response = client.post('/api/auth/login', json={'email': 'donor@example.com', 'password': 'wrong-password'})
    assert response.status_code == 401


def test_role_guard_rejects_donor_from_admin_analytics(client):
    register(client)
    login = client.post('/api/auth/login', json={'email': 'donor@example.com', 'password': 'StrongPass123!'})
    token = login.json()['data']['access_token']
    response = client.get('/api/analytics/admin', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == 403


def test_notifications_are_private_and_can_be_marked_read(client):
    register(client)
    login = client.post('/api/auth/login', json={'email': 'donor@example.com', 'password': 'StrongPass123!'})
    token = login.json()['data']['access_token']
    user_id = login.json()['data']['user']['id']
    # Insert through the overridden test database session.
    override = client.app.dependency_overrides[get_db]
    db = next(override())
    try:
        import uuid
        db.add(Notification(user_id=uuid.UUID(user_id), title='Test', message='Notification test'))
        db.commit()
    finally:
        db.close()
    headers = {'Authorization': f'Bearer {token}'}
    listing = client.get('/api/notifications', headers=headers)
    assert listing.status_code == 200
    notification_id = listing.json()['data'][0]['id']
    assert client.patch(f'/api/notifications/{notification_id}/read', headers=headers).status_code == 200
    assert client.get('/api/notifications').status_code == 401
