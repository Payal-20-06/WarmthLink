import uuid
import boto3
from botocore.exceptions import ClientError
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from app.api.deps import get_current_user
from app.core.config import settings
from app.models.models import User

router = APIRouter(prefix='/uploads', tags=['Uploads'])
ALLOWED_TYPES = {'image/jpeg', 'image/png', 'image/webp'}
MAX_BYTES = 5 * 1024 * 1024

@router.post('/image')
async def upload_image(file: UploadFile = File(...), user: User = Depends(get_current_user)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(415, 'Only JPEG, PNG and WebP images are supported')
    content = await file.read(MAX_BYTES + 1)
    if len(content) > MAX_BYTES:
        raise HTTPException(413, 'Image must be 5 MB or smaller')
    if not settings.s3_bucket_name:
        raise HTTPException(503, 'Image upload is not configured. Set S3_BUCKET_NAME in the backend .env file.')
    ext = file.filename.rsplit('.', 1)[-1].lower() if file.filename and '.' in file.filename else 'jpg'
    key = f"{settings.s3_folder}/{uuid.uuid4().hex}.{ext}"
    try:
        s3 = boto3.client('s3', region_name=settings.s3_region)
        s3.put_object(
            Bucket=settings.s3_bucket_name,
            Key=key,
            Body=content,
            ContentType=file.content_type,
        )
        url = f"https://{settings.s3_bucket_name}.s3.{settings.s3_region}.amazonaws.com/{key}"
    except ClientError as e:
        raise HTTPException(502, f'S3 upload failed: {e.response["Error"]["Message"]}')
    return {'success': True, 'data': {'url': url, 'key': key}}
