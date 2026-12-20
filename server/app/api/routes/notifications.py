import json
import time
import uuid
from datetime import timedelta
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.api.deps import get_current_user
from app.db.session import get_db, SessionLocal
from app.models.models import User, Notification

router = APIRouter(prefix='/notifications', tags=['Notifications'])

def serialize(row):
    return {'id': str(row.id), 'title': row.title, 'message': row.message, 'is_read': row.is_read, 'created_at': row.created_at.isoformat()}

@router.get('')
def list_notifications(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(100).all()
    return {'success': True, 'data': [serialize(x) for x in rows]}

@router.patch('/{notification_id}/read')
def mark_read(notification_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    try:
        parsed_id = uuid.UUID(notification_id)
    except (ValueError, TypeError):
        raise HTTPException(400, 'Invalid notification ID')
    row = db.query(Notification).filter(Notification.id == parsed_id, Notification.user_id == user.id).first()
    if not row: raise HTTPException(404, 'Notification not found')
    row.is_read = True; db.commit()
    return {'success': True, 'data': serialize(row)}

@router.patch('/read-all')
def mark_all_read(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read == False).update({'is_read': True})
    db.commit()
    return {'success': True}

@router.get('/stream')
def stream_notifications(user: User = Depends(get_current_user)):
    # Server-Sent Events. Fetch-based clients can send the Authorization header.
    def events():
        last_seen = datetime.now(timezone.utc) - timedelta(seconds=5)
        while True:
            db = SessionLocal()
            try:
                rows = db.query(Notification).filter(Notification.user_id == user.id, Notification.created_at > last_seen).order_by(Notification.created_at.asc()).all()
                for row in rows:
                    payload = json.dumps(serialize(row))
                    yield f"event: notification\ndata: {payload}\n\n"
                    last_seen = max(last_seen, row.created_at)
            finally:
                db.close()
            yield ': keep-alive\n\n'
            time.sleep(3)
    return StreamingResponse(events(), media_type='text/event-stream', headers={'Cache-Control':'no-cache','X-Accel-Buffering':'no'})
