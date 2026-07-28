import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from app.core.security import require_roles
from app.models.user import User, UserRole

router = APIRouter(prefix="/uploads", tags=["uploads"])

UPLOAD_DIR = Path("app/static/uploads/products")
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


@router.post("/product-image")
async def upload_product_image(
    file: UploadFile = File(...),
    user: User = Depends(require_roles(UserRole.admin, UserRole.shopkeeper)),
):
    # 1. Validate content-type
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid content type '{file.content_type}'. Allowed types: jpeg, png, webp.",
        )

    # 2. Validate file extension
    original_suffix = Path(file.filename or "").suffix.lower()
    if original_suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file extension '{original_suffix}'. Allowed extensions: .jpg, .jpeg, .png, .webp.",
        )

    # 3. Read file in chunks to enforce 5MB size limit
    contents = b""
    chunk_size = 64 * 1024
    while True:
        chunk = await file.read(chunk_size)
        if not chunk:
            break
        contents += chunk
        if len(contents) > MAX_FILE_SIZE_BYTES:
            raise HTTPException(
                status_code=400,
                detail="File size exceeds maximum limit of 5MB.",
            )

    # 4. Generate unique filename using uuid4 + original extension
    unique_filename = f"{uuid.uuid4()}{original_suffix}"
    dest_path = UPLOAD_DIR / unique_filename

    # Ensure upload directory exists
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    # 5. Save to disk
    dest_path.write_bytes(contents)

    # 6. Return relative URL path
    return {"url": f"/static/uploads/products/{unique_filename}"}

