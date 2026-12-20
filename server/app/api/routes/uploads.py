from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from app.api.deps import get_current_user
from app.core.config import settings
from app.models.models import User
import cloudinary
import cloudinary.uploader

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
    if not all([settings.cloudinary_cloud_name, settings.cloudinary_api_key, settings.cloudinary_api_secret]):
        raise HTTPException(503, 'Image upload is not configured. Set Cloudinary credentials in the backend .env file.')
    cloudinary.config(cloud_name=settings.cloudinary_cloud_name, api_key=settings.cloudinary_api_key, api_secret=settings.cloudinary_api_secret, secure=True)
    try:
        result = cloudinary.uploader.upload(content, folder=settings.cloudinary_folder, resource_type='image',
            allowed_formats=['jpg', 'jpeg', 'png', 'webp'],
            public_id=None)
    except Exception:
        raise HTTPException(502, 'Image provider upload failed')
    return {'success': True, 'data': {'url': result['secure_url'], 'public_id': result['public_id']}}
