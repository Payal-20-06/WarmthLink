from app.core.config import settings


def test_upload_requires_authentication(client):
    response = client.post('/api/uploads/image', files={'file': ('sample.png', b'fake-image', 'image/png')})
    assert response.status_code == 401


def test_upload_reports_missing_cloudinary_configuration(client, monkeypatch):
    from app.core.security import hash_password
    from app.db.session import get_db
    from app.models.models import User
    import uuid
    override = client.app.dependency_overrides[get_db]
    db = next(override())
    user = User(id=uuid.uuid4(), name='Donor', email='upload@example.com', password_hash=hash_password('StrongPass123!'), role='donor', is_verified=True)
    db.add(user); db.commit(); db.close()
    token = client.post('/api/auth/login', json={'email':'upload@example.com','password':'StrongPass123!'}).json()['data']['access_token']
    monkeypatch.setattr(settings, 'cloudinary_cloud_name', '')
    response = client.post('/api/uploads/image', headers={'Authorization':f'Bearer {token}'}, files={'file':('sample.png',b'fake-image','image/png')})
    assert response.status_code == 503
