import os
import hashlib
import base64
import uuid
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import List
from typing import Optional

import numpy as np
import cv2
from insightface.app import FaceAnalysis
import bcrypt
import psycopg2
import firebase_admin
from firebase_admin import credentials, messaging

from fastapi import FastAPI, HTTPException, Header, Depends, UploadFile, File, Request
from pydantic import BaseModel, Field
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from database.db_connection import get_connection

from dotenv import load_dotenv
load_dotenv(
    os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "database",
        ".env"
    ),
    override=False
)

# =========================================================
# FIREBASE ADMIN INITIALIZATION
# =========================================================

firebase_credential_path = os.getenv(
    "FIREBASE_SERVICE_ACCOUNT_PATH"
)

if not firebase_credential_path:
    raise RuntimeError(
        "FIREBASE_SERVICE_ACCOUNT_PATH is not configured"
    )

if not firebase_admin._apps:
    firebase_credential = credentials.Certificate(
        firebase_credential_path
    )

    firebase_admin.initialize_app(firebase_credential)

print("FIREBASE ADMIN INITIALIZED SUCCESSFULLY")

# Captured detection image storage
BASE_DIR = Path(__file__).resolve().parent

CAPTURE_DIR = BASE_DIR / "uploads" / "captures"

CAPTURE_DIR.mkdir(
    parents=True,
    exist_ok=True
)

# Criminal reference image storage
REFERENCE_DIR = BASE_DIR / "uploads" / "references"

REFERENCE_DIR.mkdir(
    parents=True,
    exist_ok=True
)
# =========================================================
# INSIGHTFACE MODEL INITIALIZATION
# =========================================================

face_app = FaceAnalysis(
    name="buffalo_sc",
    providers=["CPUExecutionProvider"]
)

face_app.prepare(
    ctx_id=-1,
    det_size=(320, 320)
)

print("LIGHTWEIGHT INSIGHTFACE MODEL LOADED SUCCESSFULLY")
# =========================================================
# APPLICATION
# =========================================================

app = FastAPI(
    title="CrimeVision 2.0 API",
    description=(
        "Consent-based face recognition and candidate alert "
        "system for authorized human verification."
    ),
    version="2.0.0"
)
app.mount(
    "/uploads",
    StaticFiles(directory=BASE_DIR / "uploads"),
    name="uploads"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# CONFIGURATION
# =========================================================

MATCH_THRESHOLD = float(
    os.getenv("MATCH_THRESHOLD", "40")
)

HIGH_PRIORITY_THRESHOLD = float(
    os.getenv("HIGH_PRIORITY_THRESHOLD", "80")
)

ALERT_COOLDOWN_SECONDS = int(
    os.getenv("ALERT_COOLDOWN_SECONDS", "60")
)

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "")
JWT_ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
)

bearer_scheme = HTTPBearer()

if not (
    0 <= MATCH_THRESHOLD
    < HIGH_PRIORITY_THRESHOLD
    <= 100
):
    raise ValueError(
        "Threshold configuration invalid."
    )


if ALERT_COOLDOWN_SECONDS <= 0:
    raise ValueError(
        "ALERT_COOLDOWN_SECONDS must be positive"
    )


# =========================================================
# REQUEST MODELS
# =========================================================

class FaceMatchRequest(BaseModel):

    embedding: List[float] = Field(
        ...,
        min_length=512,
        max_length=512
    )


class LoginRequest(BaseModel):

    username: str = Field(
        ...,
        min_length=1,
        max_length=100
    )

    password: str = Field(
        ...,
        min_length=1,
        max_length=72
    )

class FCMTokenRequest(BaseModel):
    token: str = Field(
        ...,
        min_length=20,
        max_length=4096
    )

class VerificationRequest(BaseModel):
    result: str = Field(
        ...,
        description="confirmed, false_match, inconclusive, unable_to_verify"
    )
    notes: str | None = Field(
        default=None,
        max_length=2000
    )


class OfficerCreateRequest(BaseModel):

    full_name: str = Field(
        ...,
        min_length=1,
        max_length=150
    )

    username: str = Field(
        ...,
        min_length=3,
        max_length=100
    )

    password: str = Field(
        ...,
        min_length=12,
        max_length=72
    )

    zone: str = Field(..., min_length=1, max_length=100)
    email: Optional[str] = Field(default=None, max_length=254)
    phone: Optional[str] = Field(default=None, max_length=30)
    designation: Optional[str] = Field(default=None, max_length=100)
    employee_id: Optional[str] = Field(default=None, max_length=100)
    age: Optional[int] = Field(default=None, ge=18, le=100)
    blood_group: Optional[str] = Field(default=None, max_length=5)
    batch_no: Optional[str] = Field(default=None, max_length=100)

class CriminalCreateRequest(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=150)
    consent_given: bool
    age: Optional[int] = Field(default=None, ge=1, le=120)
    blood_group: Optional[str] = Field(default=None, max_length=5)
    category: Optional[str] = Field(default=None, max_length=100)
    description: Optional[str] = None
    assigned_officer_id: Optional[int] = None
    metadata: dict = Field(default_factory=dict)

class DetectionRequest(BaseModel):

    camera_id: int = Field(
        ...,
        gt=0
    )

    timestamp: datetime

    embedding: List[float] = Field(
        ...,
        min_length=512,
        max_length=512
    )

    captured_image: Optional[str] = Field(
        default=None,
        max_length=5_000_000
    )

# =========================================================
# EMBEDDING VALIDATION
# =========================================================

def normalize_embedding(embedding):

    vector = np.asarray(
        embedding,
        dtype=np.float32
    )

    if vector.shape != (512,):

        raise HTTPException(
            status_code=400,
            detail="Embedding must contain exactly 512 values"
        )

    if not np.all(np.isfinite(vector)):

        raise HTTPException(
            status_code=400,
            detail="Embedding contains invalid values"
        )

    norm = np.linalg.norm(vector)

    if norm == 0:

        raise HTTPException(
            status_code=400,
            detail="Embedding cannot be zero"
        )

    return vector / norm


def vector_to_sql(embedding):

    return "[" + ",".join(
        map(str, embedding.tolist())
    ) + "]"


# =========================================================
# DATABASE CONNECTION
# =========================================================

def open_database():

    connection = get_connection()

    if connection is None:

        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )

    return connection


# =========================================================
# IDENTITY-WISE FACE MATCHING
# =========================================================

def find_best_candidate(cursor, embedding):

    vector = vector_to_sql(embedding)

    cursor.execute(
        """
        SELECT
            c.criminal_id,
            c.full_name,
            MAX(
                1 - (f.face_embedding <=> %s::vector)
            ) AS similarity

        FROM criminals c

        INNER JOIN criminal_faces f
            ON c.criminal_id = f.criminal_id

        WHERE c.consent_given = TRUE
          AND c.is_active = TRUE
          AND (
              SELECT COUNT(DISTINCT cp.photo_type)
              FROM criminal_photos cp
              WHERE cp.criminal_id = c.criminal_id
                AND LOWER(cp.photo_type) IN ('front', 'left', 'right')
          ) = 3

        GROUP BY
            c.criminal_id,
            c.full_name

        ORDER BY similarity DESC

        LIMIT 1
        """,
        (vector,)
    )

    return cursor.fetchone()


# =========================================================
# WORKER AUTHENTICATION
# =========================================================

def authenticate_worker(
    cursor,
    camera_id,
    api_key
):

    if not api_key:

        raise HTTPException(
            status_code=401,
            detail="Worker API key missing"
        )

    key_hash = hashlib.sha256(
        api_key.encode("utf-8")
    ).hexdigest()

    cursor.execute(
        """
        SELECT key_id

        FROM worker_api_keys

        WHERE camera_id = %s
          AND key_hash = %s
          AND is_active = TRUE

        LIMIT 1
        """,
        (
            camera_id,
            key_hash
        )
    )

    result = cursor.fetchone()

    if result is None:

        raise HTTPException(
            status_code=401,
            detail="Invalid worker API key"
        )


# =========================================================
# CAMERA VALIDATION
# =========================================================

def validate_camera(cursor, camera_id):

    cursor.execute(
        """
        SELECT camera_id

        FROM cameras

        WHERE camera_id = %s

        LIMIT 1
        """,
        (camera_id,)
    )

    result = cursor.fetchone()

    if result is None:

        raise HTTPException(
            status_code=404,
            detail="Camera not registered"
        )


# =========================================================
# SIMILARITY BAND
# =========================================================

def get_similarity_band(score):

    if score < MATCH_THRESHOLD:

        return "NO_MATCH"

    if score < HIGH_PRIORITY_THRESHOLD:

        return "CANDIDATE"

    return "HIGH_PRIORITY"


# =========================================================
# JWT AUTHENTICATION AND ROLE HELPERS
# =========================================================

def create_access_token(officer):

    if not JWT_SECRET_KEY:

        raise HTTPException(
            status_code=503,
            detail="JWT_SECRET_KEY is not configured on the server"
        )

    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(officer["officer_id"]),
        "username": officer["username"],
        "role": officer["role"],
        "zone": officer["zone"],
        "exp": expires_at
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials

    if not JWT_SECRET_KEY:

        raise HTTPException(
            status_code=503,
            detail="JWT_SECRET_KEY is not configured on the server"
        )

    credentials_error = HTTPException(
        status_code=401,
        detail="Invalid or expired access token",
        headers={
            "WWW-Authenticate": "Bearer"
        }
    )

    try:

        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        officer_id = int(
            payload.get("sub")
        )

    except (JWTError, TypeError, ValueError):

        raise credentials_error

    connection = open_database()
    cursor = connection.cursor()

    try:

        cursor.execute(
            """
            SELECT
                officer_id,
                full_name,
                username,
                role,
                zone,
                is_active

            FROM officers

            WHERE officer_id = %s

            LIMIT 1
            """,
            (officer_id,)
        )

        row = cursor.fetchone()

        if row is None or not row[5]:

            raise credentials_error

        return {
            "officer_id": row[0],
            "full_name": row[1],
            "username": row[2],
            "role": row[3],
            "zone": row[4]
        }

    finally:

        cursor.close()
        connection.close()

class FCMTokenRequest(BaseModel):
    fcm_token: str


@app.post("/api/fcm/register")
def register_fcm_token(
    request: FCMTokenRequest,
    current_user: dict = Depends(get_current_user)
):
    connection = open_database()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO officer_fcm_tokens
                (officer_id, fcm_token, is_active, created_at, updated_at)
            VALUES (%s, %s, TRUE, NOW(), NOW())
            ON CONFLICT (fcm_token)
            DO UPDATE SET
                officer_id = EXCLUDED.officer_id,
                is_active = TRUE,
                updated_at = NOW()
            """,
            (
                current_user["officer_id"],
                request.fcm_token
            )
        )

        connection.commit()

        return {
            "success": True,
            "message": "FCM token registered successfully"
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()       


def require_admin(
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "admin":

        raise HTTPException(
            status_code=403,
            detail="Administrator access required"
        )

    return current_user


# =========================================================
# LOGIN RATE LIMITING (PostgreSQL-backed; shared across workers)
# =========================================================
LOGIN_WINDOW_MINUTES = int(os.getenv("LOGIN_WINDOW_MINUTES", "15"))
LOGIN_MAX_FAILURES = int(os.getenv("LOGIN_MAX_FAILURES", "5"))


def _login_rate_limit_key(username: str, client_ip: str) -> str:
    raw = f"{username.strip().casefold()}|{client_ip}".encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def _check_login_rate_limit(cursor, rate_key: str):
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS login_attempts (
            attempt_id BIGSERIAL PRIMARY KEY,
            rate_key CHAR(64) NOT NULL,
            attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    """)
    cursor.execute(
        "DELETE FROM login_attempts WHERE attempted_at < NOW() - INTERVAL '1 day'"
    )
    cursor.execute("""
        SELECT COUNT(*), MIN(attempted_at)
        FROM login_attempts
        WHERE rate_key = %s
          AND attempted_at >= NOW() - (%s * INTERVAL '1 minute')
    """, (rate_key, LOGIN_WINDOW_MINUTES))
    count, oldest_attempt = cursor.fetchone()
    if count >= LOGIN_MAX_FAILURES:
        cursor.execute("""
            SELECT GREATEST(1, CEIL(EXTRACT(EPOCH FROM
                (%s + (%s * INTERVAL '1 minute') - NOW())
            )))::INTEGER
        """, (oldest_attempt, LOGIN_WINDOW_MINUTES))
        retry_after = cursor.fetchone()[0]
        raise HTTPException(
            status_code=429,
            detail=f"Too many failed login attempts. Try again in {retry_after} seconds.",
            headers={"Retry-After": str(retry_after)}
        )


def _record_failed_login(cursor, rate_key: str):
    cursor.execute("INSERT INTO login_attempts (rate_key) VALUES (%s)", (rate_key,))


def _clear_login_failures(cursor, rate_key: str):
    cursor.execute("DELETE FROM login_attempts WHERE rate_key = %s", (rate_key,))


# =========================================================
# AUTHENTICATION ROUTES
# =========================================================

@app.post("/api/auth/login")
def login(request: LoginRequest, http_request: Request):

    if not JWT_SECRET_KEY:

        raise HTTPException(
            status_code=503,
            detail="JWT_SECRET_KEY is not configured on the server"
        )

    connection = open_database()
    cursor = connection.cursor()
    rate_key = _login_rate_limit_key(
        request.username,
        http_request.client.host if http_request.client else "unknown"
    )

    try:
        _check_login_rate_limit(cursor, rate_key)

        cursor.execute(
            """
            SELECT
                officer_id,
                full_name,
                username,
                password_hash,
                role,
                zone,
                is_active

            FROM officers

            WHERE username = %s
               OR officer_id::text = %s

            LIMIT 1
            """,
            (request.username.strip(), request.username.strip())
        )

        row = cursor.fetchone()

        if row is None or not row[6]:
            _record_failed_login(cursor, rate_key)
            connection.commit()

            raise HTTPException(
                status_code=401,
                detail="Invalid username or password"
            )

        try:

            password_valid = bcrypt.checkpw(
                request.password.encode("utf-8"),
                row[3].encode("utf-8")
            )

        except (ValueError, TypeError):

            password_valid = False

        if not password_valid:
            _record_failed_login(cursor, rate_key)
            connection.commit()

            raise HTTPException(
                status_code=401,
                detail="Invalid username or password"
            )

        officer = {
            "officer_id": row[0],
            "full_name": row[1],
            "username": row[2],
            "role": row[4],
            "zone": row[5]
        }

        _clear_login_failures(cursor, rate_key)
        connection.commit()

        access_token = create_access_token(
            officer
        )

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "user": officer
        }

    finally:

        cursor.close()
        connection.close()


@app.get("/api/auth/me")
def read_current_user(
    current_user=Depends(get_current_user)
):

    return {
        "user": current_user
    }


@app.post(
    "/api/auth/officers",
    status_code=201
)
def create_officer(
    request: OfficerCreateRequest,
    admin=Depends(require_admin)
):

    password_bytes = request.password.encode("utf-8")

    if len(password_bytes) > 72:

        raise HTTPException(
            status_code=400,
            detail="Password cannot exceed 72 UTF-8 bytes"
        )

    password_hash = bcrypt.hashpw(
        password_bytes,
        bcrypt.gensalt()
    ).decode("utf-8")

    connection = open_database()
    cursor = connection.cursor()

    try:

        cursor.execute(
            """
            INSERT INTO officers (
                full_name,
                username,
                password_hash,
                role, zone, is_active, email, phone, designation, employee_id, age, blood_group, batch_no
            )
            VALUES (%s, %s, %s, 'officer', %s, TRUE, %s, %s, %s, %s, %s, %s, %s)

            RETURNING
                officer_id,
                full_name,
                username,
                role,
                zone
            """,
            (
                request.full_name.strip(),
                request.username.strip(),
                password_hash, request.zone.strip(), request.email, request.phone,
                request.designation, request.employee_id, request.age, request.blood_group, request.batch_no
            )
        )

        row = cursor.fetchone()
        write_audit(cursor, admin["officer_id"], "officer.created", "officer", row[0], {"username": row[2]})
        connection.commit()

        return {
            "message": "Officer account created",
            "officer": {
                "officer_id": row[0],
                "full_name": row[1],
                "username": row[2],
                "role": row[3],
                "zone": row[4]
            }
        }

    except psycopg2.IntegrityError:

        connection.rollback()

        raise HTTPException(
            status_code=409,
            detail="Username already exists"
        )

    except Exception:

        connection.rollback()
        raise

    finally:

        cursor.close()
        connection.close()

@app.post("/api/criminals", status_code=201)
def create_criminal(
    request: CriminalCreateRequest,
    current_user=Depends(get_current_user)
):
    full_name = request.full_name.strip()

    if not full_name:
        raise HTTPException(
            status_code=400,
            detail="Full name is required"
        )

    if request.consent_given is not True:
        raise HTTPException(
            status_code=400,
            detail="Explicit consent is required"
        )

    connection = open_database()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO criminals (
                full_name, consent_given, is_active, age, blood_group, category,
                description, assigned_officer_id, metadata
            )
            VALUES (%s, TRUE, TRUE, %s, %s, %s, %s, %s, %s::jsonb)
            RETURNING criminal_id, full_name
            """,
            (full_name, request.age, request.blood_group, request.category,
             request.description, request.assigned_officer_id, __import__('json').dumps(request.metadata))
        )

        row = cursor.fetchone()
        write_audit(cursor, current_user["officer_id"], "identity.created", "criminal", row[0], {"consent_given": True})
        connection.commit()

        return {
            "message": "Criminal record created",
            "criminal_id": row[0],
            "full_name": row[1],
            "consent_given": True
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()

@app.get("/api/criminals")
def get_criminals(
    current_user=Depends(get_current_user)
):
    connection = open_database()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT
                criminal_id,
                full_name,
                is_active,
                consent_given,
                created_at,
                age, blood_group, category, description, assigned_officer_id, metadata
            FROM criminals
            ORDER BY criminal_id DESC
        """)

        rows = cursor.fetchall()

        criminals = [
            {
                "criminal_id": row[0],
                "full_name": row[1],
                "status": "Active" if row[2] else "Inactive",
                "consent_given": row[3],
                "created_at": row[4], "age": row[5], "blood_group": row[6],
                "category": row[7], "description": row[8], "assigned_officer_id": row[9], "metadata": row[10]
            }
            for row in rows
        ]

        return {"criminals": criminals}

    finally:
        cursor.close()
        connection.close()

@app.post("/api/alerts/{alert_id}/verify")
def verify_alert(
    alert_id: int,
    request: VerificationRequest,
    current_user=Depends(get_current_user)
):
    allowed_results = {
        "confirmed",
        "false_match",
        "inconclusive",
        "unable_to_verify"
    }

    result = request.result.strip().lower()

    if result not in allowed_results:
        raise HTTPException(
            status_code=400,
            detail="Invalid verification result"
        )

    connection = open_database()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT assigned_officer_id
            FROM alerts
            WHERE alert_id = %s
            FOR UPDATE
            """,
            (alert_id,)
        )

        alert = cursor.fetchone()

        if alert is None:
            raise HTTPException(
                status_code=404,
                detail="Alert not found"
            )

        assigned_officer_id = alert[0]

        if (
            current_user["role"].lower() != "admin"
            and assigned_officer_id != current_user["officer_id"]
        ):
            raise HTTPException(
                status_code=403,
                detail="You can verify only your assigned alerts"
            )

        cursor.execute(
            """
            SELECT verification_id
            FROM verifications
            WHERE alert_id = %s
            LIMIT 1
            """,
            (alert_id,)
        )

        if cursor.fetchone() is not None:
            raise HTTPException(
                status_code=409,
                detail="This alert has already been verified"
            )

        cursor.execute(
            """
            INSERT INTO verifications
                (alert_id, officer_id, result, notes, verified_at)
            VALUES (%s, %s, %s, %s, CURRENT_TIMESTAMP)
            """,
            (
                alert_id,
                current_user["officer_id"],
                result,
                request.notes
            )
        )

        cursor.execute(
            """
            UPDATE alerts
            SET status = 'verified',
                verified_at = CURRENT_TIMESTAMP
            WHERE alert_id = %s
            """,
            (alert_id,)
        )

        write_audit(cursor, current_user["officer_id"], "alert.verified", "alert", alert_id, {"result": result})
        connection.commit()

        return {
            "message": "Alert verification submitted",
            "alert_id": alert_id,
            "result": result
        }

    except HTTPException:
        connection.rollback()
        raise

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()

@app.get("/api/alerts")
def get_alerts(current_user=Depends(get_current_user)):
    connection = open_database()
    cursor = connection.cursor()

    try:
        query = """
            SELECT
                a.alert_id,
                a.candidate_id,
                a.assigned_officer_id,
                a.priority,
                COALESCE(v.result, a.status) AS status,
                a.created_at,
                c.criminal_id,
                c.full_name,
                mc.similarity_score,
                d.camera_id,
                cam.camera_name,
                cam.zone,
                cam.location,
                d.detected_at,
                d.snapshot_path,
                    (
                        SELECT cp.photo_path
                        FROM criminal_photos cp
                        WHERE cp.criminal_id = c.criminal_id
                        AND cp.photo_type = 'front'
                        LIMIT 1
                    ) AS reference_photo_path
            FROM alerts a
            JOIN match_candidates mc
                ON a.candidate_id = mc.candidate_id
            JOIN detections d
                ON mc.detection_id = d.detection_id
            JOIN cameras cam
                ON d.camera_id = cam.camera_id
            JOIN criminals c
                ON mc.criminal_id = c.criminal_id
            LEFT JOIN verifications v
                ON v.alert_id = a.alert_id
        """

        params = ()

        if current_user["role"].lower() != "admin":
            query += " WHERE a.assigned_officer_id = %s"
            params = (current_user["officer_id"],)

        query += " ORDER BY a.created_at DESC"

        cursor.execute(query, params)
        rows = cursor.fetchall()

        columns = [desc[0] for desc in cursor.description]
        alerts = [dict(zip(columns, row)) for row in rows]

        return {"alerts": alerts}

    finally:
        cursor.close()
        connection.close()
@app.get("/api/alerts/{alert_id}/images/{image_type}")
def get_alert_image(
    alert_id: int,
    image_type: str,
    current_user=Depends(get_current_user)
    ):
    """Serve alert evidence only to the assigned officer (or an admin)."""
    if image_type not in {"captured", "reference"}:
        raise HTTPException(status_code=400, detail="Invalid image type")

    connection = open_database()
    cursor = connection.cursor()
    try:
        cursor.execute(
            """
            SELECT
                a.assigned_officer_id,
                d.snapshot_path,
                cp.photo_path
            FROM alerts a
            JOIN match_candidates mc ON a.candidate_id = mc.candidate_id
            JOIN detections d ON mc.detection_id = d.detection_id
            JOIN criminals c ON mc.criminal_id = c.criminal_id
            LEFT JOIN criminal_photos cp
                ON cp.criminal_id = c.criminal_id
                AND cp.photo_type = 'front'
            WHERE a.alert_id = %s
            LIMIT 1
            """,
            (alert_id,)
        )
        row = cursor.fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Alert not found")

        assigned_officer_id, captured_path, reference_path = row
        if (
            current_user["role"].lower() != "admin"
            and assigned_officer_id != current_user["officer_id"]
        ):
            raise HTTPException(status_code=403, detail="You can view only your assigned alert images")

        stored_path = captured_path if image_type == "captured" else reference_path
        if not stored_path:
            raise HTTPException(status_code=404, detail="Image not available")

        uploads_root = (BASE_DIR / "uploads").resolve()
        image_path = (BASE_DIR / str(stored_path)).resolve()
        try:
            image_path.relative_to(uploads_root)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid image path")

        if not image_path.is_file():
            raise HTTPException(status_code=404, detail="Image file not found")

        return FileResponse(image_path)
    finally:
        cursor.close()
        connection.close()


# =========================================================
# BASIC ROUTES
# =========================================================

@app.get("/")
def home():

    return {
        "project": "CrimeVision 2.0",
        "status": "Backend running",
        "message": "API is ready"
    }


@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "service": "CrimeVision Backend"
    }


@app.get("/api/status")
def api_status():

    connection = None

    try:

        connection = get_connection()

        if connection is None:
            database_status = "Disconnected"
        else:
            database_status = "Connected"

        return {
            "database": database_status,
            "face_recognition": "InsightFace embeddings supported",
            "worker_authentication": "Enabled",
            "human_verification": "Mandatory",
            "matching_threshold": MATCH_THRESHOLD,
            "high_priority_threshold": HIGH_PRIORITY_THRESHOLD,
            "alert_cooldown_seconds": ALERT_COOLDOWN_SECONDS
        }

    finally:

        if connection is not None:
            connection.close()


# =========================================================
# FACE MATCH API
# =========================================================

@app.post("/api/match-face")
def match_face(request: FaceMatchRequest):

    embedding = normalize_embedding(
        request.embedding
    )

    connection = open_database()
    cursor = connection.cursor()

    try:

        result = find_best_candidate(
            cursor,
            embedding
        )

        if result is None:

            return {
                "match_found": False,
                "message": "No enrolled identity available",
                "stored": False,
                "human_verification": "Not required"
            }

        criminal_id, full_name, similarity = result

        score = max(
            0.0,
            min(100.0, float(similarity) * 100)
        )

        band = get_similarity_band(score)

        if band == "NO_MATCH":

            return {
                "match_found": False,
                "message": "No candidate match",
                "stored": False,
                "human_verification": "Not required"
            }

        return {
            "match_found": True,
            "candidate_id": criminal_id,
            "candidate_name": full_name,
            "similarity_score": round(score, 2),
            "priority": band,
            "human_verification": "Mandatory",
            "warning": (
                "Potential match only. "
                "Officer must verify identity."
            )
        }

    except HTTPException:
        raise

    except Exception as error:

        connection.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Face matching failed: {str(error)}"
        )

    finally:

        cursor.close()
        connection.close()


@app.post("/api/criminals/{criminal_id}/photos")
async def upload_criminal_photo(
    criminal_id: int,
    photo_type: str,
    file: UploadFile = File(...),
    current_user=Depends(get_current_user)
):
    allowed_types = {"front", "left", "right"}

    if photo_type.lower() not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Invalid photo type"
        )

    allowed_mime_types = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp"
    }

    extension = allowed_mime_types.get(file.content_type)

    if not extension:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    image_data = await file.read(5 * 1024 * 1024 + 1)

    if len(image_data) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image must be 5 MB or smaller"
        )

    # Decode uploaded image
    image_array = np.frombuffer(image_data, dtype=np.uint8)
    image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or unreadable image"
        )

    # Generate face embedding
    try:
        detected_faces = face_app.get(image)
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Face detection failed"
        )

    if len(detected_faces) == 0:
        raise HTTPException(
            status_code=400,
            detail="No face detected in uploaded image"
        )

    if len(detected_faces) != 1:
        raise HTTPException(
            status_code=400,
            detail="Image must contain exactly one face"
        )

    embedding = np.asarray(
        detected_faces[0].normed_embedding,
        dtype=np.float32
    )

    if (
        embedding.shape != (512,)
        or not np.all(np.isfinite(embedding))
        or not np.isclose(np.linalg.norm(embedding), 1.0, atol=0.01)
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid face embedding generated"
        )

    vector_string = "[" + ",".join(
        map(str, embedding.tolist())
    ) + "]"

    filename = f"{uuid.uuid4().hex}{extension}"
    image_file = REFERENCE_DIR / filename

    connection = open_database()

    if connection is None:
        raise HTTPException(
            status_code=500,
            detail="Database connection failed"
        )

    cursor = connection.cursor()

    try:
        # Verify criminal and enrollment consent
        cursor.execute(
            """
            SELECT criminal_id, consent_given
            FROM criminals
            WHERE criminal_id = %s
            """,
            (criminal_id,)
        )

        criminal = cursor.fetchone()

        if criminal is None:
            raise HTTPException(
                status_code=404,
                detail="Criminal not found"
            )

        if not criminal[1]:
            raise HTTPException(
                status_code=403,
                detail="Biometric enrollment consent is required"
            )

        # Make photo uploads retry-safe. If a previous attempt already saved
        # this view, do not insert the same (criminal_id, photo_type) again.
        cursor.execute(
            """
            SELECT photo_id, photo_path
            FROM criminal_photos
            WHERE criminal_id = %s AND LOWER(photo_type) = %s
            LIMIT 1
            """,
            (criminal_id, photo_type.lower())
        )
        existing_photo = cursor.fetchone()
        if existing_photo:
            connection.rollback()
            return {
                "message": "Reference photo was already saved; duplicate upload skipped",
                "photo_id": existing_photo[0],
                "criminal_id": criminal_id,
                "photo_type": photo_type.lower(),
                "photo_path": existing_photo[1],
                "already_exists": True
            }

        # Save reference image
        image_file.write_bytes(image_data)

        photo_path = str(
            Path("uploads") / "references" / filename
        )

        cursor.execute(
            """
            INSERT INTO criminal_photos (
                criminal_id,
                photo_type,
                photo_path
            )
            VALUES (%s, %s, %s)
            RETURNING photo_id
            """,
            (criminal_id, photo_type.lower(), photo_path)
        )

        photo_id = cursor.fetchone()[0]

        # Save 512-dimensional face embedding
        cursor.execute(
            """
            INSERT INTO criminal_faces (
                criminal_id,
                face_embedding
            )
            VALUES (%s, %s::vector)
            """,
            (criminal_id, vector_string)
        )

        connection.commit()

        return {
            "message": "Reference photo and face embedding saved successfully",
            "photo_id": photo_id,
            "criminal_id": criminal_id,
            "photo_type": photo_type.lower(),
            "photo_path": photo_path,
            "embedding_dimension": 512
        }

    except HTTPException:
        connection.rollback()

        if image_file.exists():
            image_file.unlink()

        raise

    except Exception as error:
        connection.rollback()

        if image_file.exists():
            image_file.unlink()

        print("PHOTO ENROLLMENT ERROR:", error)

        raise HTTPException(
            status_code=500,
            detail="Reference photo and embedding upload failed"
        )

    finally:
        cursor.close()
        connection.close()
        await file.close()

# =========================================================
# AUTHENTICATED CAMERA DETECTION API
# =========================================================

@app.post("/api/detections")
def receive_detection(
    request: DetectionRequest,
    x_api_key: str = Header(None)
):

    embedding = normalize_embedding(
        request.embedding
    )
    captured_image = request.captured_image
    
    connection = open_database()
    cursor = connection.cursor()

    try:

        # 1. Authenticate Edge AI Worker

        authenticate_worker(
            cursor,
            request.camera_id,
            x_api_key
        )

        # 2. Validate camera

        validate_camera(
            cursor,
            request.camera_id
        )

        # 3. Find best enrolled identity

        result = find_best_candidate(
            cursor,
            embedding
        )

        if result is None:

            connection.commit()

            return {
                "success": True,
                "match_found": False,
                "message": "No enrolled identity available",
                "stored": False
            }

        criminal_id, full_name, similarity = result

        score = max(
            0.0,
            min(100.0, float(similarity) * 100)
        )

        band = get_similarity_band(score)

        # 4. No match: do not store biometric data

        if band == "NO_MATCH":

            connection.commit()

            return {
                "success": True,
                "match_found": False,
                "message": "No candidate match",
                "stored": False
            }
        # Save captured image
        snapshot_path = None

        if request.captured_image:
            try:
                image_data = base64.b64decode(
                    request.captured_image,
                    validate=True
                )

                if len(image_data) > 3 * 1024 * 1024:
                    raise ValueError("Image exceeds 3 MB limit")

                filename = f"{uuid.uuid4().hex}.jpg"
                image_file = CAPTURE_DIR / filename
                image_file.write_bytes(image_data)

                snapshot_path = str(
                    Path("uploads") / "captures" / filename
                )

            except Exception:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid captured image"
                )
        # 5. Store matched detection

        cursor.execute(
            """
            INSERT INTO detections (
                camera_id,
                detected_at,
                similarity_score,
                match_status,
                snapshot_path
            )

            VALUES (%s, %s, %s, %s, %s)
            RETURNING detection_id
            """,
            (
                request.camera_id,
                request.timestamp,
                score,
                band,
                snapshot_path
            )
        )

        detection_id = cursor.fetchone()[0]

        # 6. Store candidate record

        cursor.execute(
            """
            INSERT INTO match_candidates (
                detection_id,
                criminal_id,
                similarity_score,
                created_at
            )

            VALUES (%s, %s, %s, NOW())

            RETURNING candidate_id
            """,
            (
                detection_id,
                criminal_id,
                score
            )
        )

        candidate_id = cursor.fetchone()[0]

        # 7. Prevent concurrent duplicate alerts

        cursor.execute(
            """
            SELECT pg_advisory_xact_lock(%s, %s)
            """,
            (
                request.camera_id,
                criminal_id
            )
        )

        # 8. Check alert cooldown

        cursor.execute(
            """
            SELECT a.alert_id

            FROM alerts a

            INNER JOIN match_candidates mc
                ON a.candidate_id = mc.candidate_id

            INNER JOIN detections d
                ON mc.detection_id = d.detection_id

            WHERE mc.criminal_id = %s

              AND d.camera_id = %s

              AND a.created_at >=
                  NOW() - (%s * INTERVAL '1 second')

            LIMIT 1
            """,
            (
                criminal_id,
                request.camera_id,
                ALERT_COOLDOWN_SECONDS
            )
        )

        existing_alert = cursor.fetchone()

        alert_created = False
        alert_id = None

        # 9. Create alert if cooldown expired

        if existing_alert is None:

            priority = (
                "HIGH"
                if band == "HIGH_PRIORITY"
                else "NORMAL"
            )

            # Find an active officer assigned to this camera's zone
            cursor.execute(
                """
                SELECT o.officer_id
                FROM officers o
                INNER JOIN cameras c
                    ON LOWER(TRIM(o.zone)) = LOWER(TRIM(c.zone))
                WHERE c.camera_id = %s
                  AND o.is_active = TRUE
                  AND LOWER(o.role) = 'officer'
                ORDER BY o.officer_id
                LIMIT 1
                """,
                (request.camera_id,)
            )

            officer_row = cursor.fetchone()

            assigned_officer_id = (
                officer_row[0] if officer_row else None
            )

            # Create alert and assign officer
            cursor.execute(
                """
                INSERT INTO alerts (
                    candidate_id,
                    assigned_officer_id,
                    priority,
                    status,
                    created_at
                )
                VALUES (%s, %s, %s, %s, NOW())
                RETURNING alert_id
                """,
                (
                    candidate_id,
                    assigned_officer_id,
                    priority,
                    "PENDING_VERIFICATION"
                )
            )

            alert_id = cursor.fetchone()[0]

            alert_created = True

        # 10. Commit transaction

        connection.commit()

        # 11. Send FCM push to ALL active registered devices
        if alert_created:
            try:
                cursor.execute(
                    """
                    SELECT fcm_token
                    FROM officer_fcm_tokens
                    WHERE is_active = TRUE
                    """
                )

                token_rows = cursor.fetchall()
                fcm_tokens = [row[0] for row in token_rows]

                if fcm_tokens:
                    # Firebase multicast supports max 500 tokens per request
                    for start in range(0, len(fcm_tokens), 500):
                        token_batch = fcm_tokens[start:start + 500]

                        message = messaging.MulticastMessage(
                            notification=messaging.Notification(
                                title="New Crime Alert",
                                body=(
                                    f"A {priority} priority alert "
                                    f"requires your verification."
                                ),
                            ),
                            data={
                                "type": "NEW_ALERT",
                                "alert_id": str(alert_id),
                                "priority": str(priority),
                            },
                            tokens=token_batch,
                        )

                        response = messaging.send_each_for_multicast(message)

                        print(
                            f"FCM batch {start // 500 + 1}: "
                            f"sent {response.success_count}, "
                            f"failed {response.failure_count}"
                        )

                        # Process each batch before token_batch changes.
                        for index, result in enumerate(response.responses):
                            if result.success:
                                continue

                            error_code = getattr(result.exception, "code", None)
                            print(
                                f"FCM FAILURE | Batch token index: {index} | "
                                f"Error code: {error_code} | "
                                f"Error: {str(result.exception)}"
                            )

                            if error_code in (
                                "registration-token-not-registered",
                                "invalid-registration-token",
                            ):
                                cursor.execute(
                                    """
                                    UPDATE officer_fcm_tokens
                                    SET is_active = FALSE,
                                        updated_at = NOW()
                                    WHERE fcm_token = %s
                                    """,
                                    (token_batch[index],)
                                )

                    connection.commit()

                else:
                    print("No active FCM tokens registered.")

            except Exception as fcm_error:
                print(f"FCM notification failed: {fcm_error}")

        return {
            "success": True,
            "match_found": True,
            "detection_id": detection_id,
            "candidate_id": candidate_id,
            "candidate_name": full_name,
            "similarity_score": round(score, 2),
            "priority": band,
            "alert_created": alert_created,
            "alert_id": alert_id,
            "human_verification": "Mandatory",
            "warning": (
                "Potential match only. "
                "Officer must verify identity."
            )
        }

    except HTTPException:

        connection.rollback()
        raise

    except Exception as error:

        connection.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Detection processing failed: {str(error)}"
        )

    finally:

        cursor.close()
        connection.close()

# =========================================================
# PERSISTENT WORKSPACE APIs (schema-backed)
# =========================================================

from pydantic import BaseModel, Field

class CameraCreateRequest(BaseModel):
    camera_name: str = Field(..., min_length=1, max_length=100)
    location: Optional[str] = Field(default=None, max_length=255)
    zone: Optional[str] = Field(default=None, max_length=100)

class CameraUpdateRequest(BaseModel):
    camera_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    location: Optional[str] = Field(default=None, max_length=255)
    zone: Optional[str] = Field(default=None, max_length=100)

class OfficerUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    zone: Optional[str] = Field(default=None, max_length=100)
    is_active: Optional[bool] = None
    email: Optional[str] = Field(default=None, max_length=254)
    phone: Optional[str] = Field(default=None, max_length=30)
    designation: Optional[str] = Field(default=None, max_length=100)
    employee_id: Optional[str] = Field(default=None, max_length=100)
    age: Optional[int] = Field(default=None, ge=18, le=100)
    blood_group: Optional[str] = Field(default=None, max_length=5)
    batch_no: Optional[str] = Field(default=None, max_length=100)
    password: Optional[str] = Field(default=None, min_length=12, max_length=72)

class CriminalUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    is_active: Optional[bool] = None
    age: Optional[int] = Field(default=None, ge=1, le=120)
    blood_group: Optional[str] = Field(default=None, max_length=5)
    category: Optional[str] = Field(default=None, max_length=100)
    description: Optional[str] = None
    assigned_officer_id: Optional[int] = None
    metadata: Optional[dict] = None


def write_audit(cursor, officer_id, action, entity_type=None, entity_id=None, details=None):
    cursor.execute(
        """INSERT INTO audit_logs (officer_id, action, entity_type, entity_id, details)
           VALUES (%s, %s, %s, %s, %s::jsonb)""",
        (officer_id, action, entity_type, entity_id,
         __import__('json').dumps(details or {}))
    )


@app.get('/api/dashboard')
def dashboard_summary(current_user=Depends(get_current_user)):
    connection = open_database(); cursor = connection.cursor()
    try:
        where = ''
        params = ()
        if current_user['role'].lower() != 'admin':
            where = ' WHERE assigned_officer_id = %s'
            params = (current_user['officer_id'],)
        cursor.execute('SELECT COUNT(*) FROM alerts' + where, params)
        total_alerts = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM alerts" + where + (" AND " if where else " WHERE ") + "LOWER(status) <> 'verified'", params)
        pending_alerts = cursor.fetchone()[0]
        cursor.execute('SELECT COUNT(*) FROM cameras')
        cameras = cursor.fetchone()[0]
        cursor.execute('SELECT COUNT(*) FROM criminals WHERE is_active = TRUE AND consent_given = TRUE')
        identities = cursor.fetchone()[0]
        cursor.execute('SELECT COUNT(*) FROM officers WHERE is_active = TRUE')
        officers = cursor.fetchone()[0]
        return {'total_alerts': total_alerts, 'pending_alerts': pending_alerts,
                'cameras': cameras, 'consented_active_identities': identities,
                'active_officers': officers}
    finally:
        cursor.close(); connection.close()


@app.get('/api/cameras')
def list_cameras(current_user=Depends(get_current_user)):
    connection = open_database(); cursor = connection.cursor()
    try:
        cursor.execute('SELECT camera_id, camera_name, location, zone, created_at FROM cameras ORDER BY camera_id')
        rows = cursor.fetchall()
        return {'cameras': [{'camera_id': r[0], 'camera_name': r[1], 'location': r[2], 'zone': r[3], 'created_at': r[4]} for r in rows]}
    finally:
        cursor.close(); connection.close()


@app.post('/api/cameras', status_code=201)
def create_camera(request: CameraCreateRequest, current_user=Depends(require_admin)):
    connection = open_database(); cursor = connection.cursor()
    try:
        cursor.execute('INSERT INTO cameras (camera_name, location, zone) VALUES (%s,%s,%s) RETURNING camera_id, camera_name, location, zone, created_at',
                       (request.camera_name.strip(), request.location, request.zone))
        row = cursor.fetchone()
        write_audit(cursor, current_user['officer_id'], 'camera.created', 'camera', row[0], {'camera_name': row[1], 'zone': row[3]})
        connection.commit()
        return {'camera': {'camera_id': row[0], 'camera_name': row[1], 'location': row[2], 'zone': row[3], 'created_at': row[4]}}
    except Exception:
        connection.rollback(); raise
    finally:
        cursor.close(); connection.close()


@app.patch('/api/cameras/{camera_id}')
def update_camera(camera_id: int, request: CameraUpdateRequest, current_user=Depends(require_admin)):
    updates = request.dict(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail='No camera fields supplied')
    allowed = {'camera_name', 'location', 'zone'}
    if set(updates) - allowed:
        raise HTTPException(status_code=400, detail='Unsupported camera fields')
    connection = open_database(); cursor = connection.cursor()
    try:
        fields = list(updates)
        sql = ', '.join(f'{field} = %s' for field in fields)
        cursor.execute(f'UPDATE cameras SET {sql} WHERE camera_id = %s RETURNING camera_id, camera_name, location, zone', [updates[k] for k in fields] + [camera_id])
        row = cursor.fetchone()
        if not row: raise HTTPException(status_code=404, detail='Camera not found')
        write_audit(cursor, current_user['officer_id'], 'camera.updated', 'camera', camera_id, updates)
        connection.commit()
        return {'camera': {'camera_id': row[0], 'camera_name': row[1], 'location': row[2], 'zone': row[3]}}
    except Exception:
        connection.rollback(); raise
    finally:
        cursor.close(); connection.close()


@app.get('/api/officers')
def list_officers(current_user=Depends(require_admin)):
    connection = open_database(); cursor = connection.cursor()
    try:
        cursor.execute('SELECT officer_id, full_name, username, role, zone, is_active, created_at, email, phone, designation, employee_id, age, blood_group, batch_no FROM officers ORDER BY officer_id DESC')
        return {'officers': [{'officer_id': r[0], 'full_name': r[1], 'username': r[2], 'role': r[3], 'zone': r[4], 'is_active': r[5], 'created_at': r[6], 'email': r[7], 'phone': r[8], 'designation': r[9], 'employee_id': r[10], 'age': r[11], 'blood_group': r[12], 'batch_no': r[13]} for r in cursor.fetchall()]}
    finally:
        cursor.close(); connection.close()


@app.patch('/api/officers/{officer_id}')
def update_officer(officer_id: int, request: OfficerUpdateRequest, current_user=Depends(require_admin)):
    updates = request.dict(exclude_unset=True)
    if not updates: raise HTTPException(status_code=400, detail='No officer fields supplied')
    if 'password' in updates:
        raw = updates.pop('password')
        if len(raw.encode('utf-8')) > 72: raise HTTPException(status_code=400, detail='Password cannot exceed 72 UTF-8 bytes')
        updates['password_hash'] = bcrypt.hashpw(raw.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    connection = open_database(); cursor = connection.cursor()
    try:
        fields = list(updates)
        sql = ', '.join(f'{field} = %s' for field in fields)
        cursor.execute(f'UPDATE officers SET {sql} WHERE officer_id = %s RETURNING officer_id, full_name, username, role, zone, is_active', [updates[k] for k in fields] + [officer_id])
        row = cursor.fetchone()
        if not row: raise HTTPException(status_code=404, detail='Officer not found')
        write_audit(cursor, current_user['officer_id'], 'officer.updated', 'officer', officer_id, {k: ('[updated]' if k == 'password_hash' else v) for k,v in updates.items()})
        connection.commit()
        return {'officer': {'officer_id': row[0], 'full_name': row[1], 'username': row[2], 'role': row[3], 'zone': row[4], 'is_active': row[5]}}
    except Exception:
        connection.rollback(); raise
    finally:
        cursor.close(); connection.close()


@app.patch('/api/criminals/{criminal_id}')
def update_criminal(criminal_id: int, request: CriminalUpdateRequest, current_user=Depends(get_current_user)):
    updates = request.dict(exclude_unset=True)
    if not updates: raise HTTPException(status_code=400, detail='No identity fields supplied')
    connection = open_database(); cursor = connection.cursor()
    try:
        fields = list(updates); sql = ', '.join((f"{field} = %s::jsonb" if field == 'metadata' else f'{field} = %s') for field in fields)
        values = [__import__('json').dumps(updates[k]) if k == 'metadata' else updates[k] for k in fields]
        cursor.execute(f'UPDATE criminals SET {sql} WHERE criminal_id = %s RETURNING criminal_id, full_name, consent_given, is_active', values + [criminal_id])
        row = cursor.fetchone()
        if not row: raise HTTPException(status_code=404, detail='Identity not found')
        write_audit(cursor, current_user['officer_id'], 'identity.updated', 'criminal', criminal_id, updates)
        connection.commit()
        return {'criminal': {'criminal_id': row[0], 'full_name': row[1], 'consent_given': row[2], 'status': 'Active' if row[3] else 'Inactive'}}
    except Exception:
        connection.rollback(); raise
    finally:
        cursor.close(); connection.close()


@app.get('/api/audit-logs')
def list_audit_logs(limit: int = 200, current_user=Depends(require_admin)):
    limit = max(1, min(limit, 500))
    connection = open_database(); cursor = connection.cursor()
    try:
        cursor.execute('''SELECT l.log_id, l.officer_id, o.full_name, l.action, l.entity_type,
                          l.entity_id, l.details, l.created_at
                          FROM audit_logs l LEFT JOIN officers o ON l.officer_id=o.officer_id
                          ORDER BY l.created_at DESC LIMIT %s''', (limit,))
        return {'logs': [{'log_id': r[0], 'officer_id': r[1], 'officer_name': r[2], 'action': r[3], 'entity_type': r[4], 'entity_id': r[5], 'details': r[6], 'created_at': r[7]} for r in cursor.fetchall()]}
    finally:
        cursor.close(); connection.close()


@app.get('/api/history')
def list_history(limit: int = 200, current_user=Depends(get_current_user)):
    limit = max(1, min(limit, 500))
    connection = open_database(); cursor = connection.cursor()
    try:
        if current_user['role'].lower() == 'admin':
            cursor.execute('''SELECT a.alert_id, c.full_name, cam.camera_name, cam.zone, a.status,
                              a.priority, a.created_at, a.verified_at
                              FROM alerts a JOIN match_candidates mc ON mc.candidate_id=a.candidate_id
                              JOIN criminals c ON c.criminal_id=mc.criminal_id
                              JOIN detections d ON d.detection_id=mc.detection_id
                              LEFT JOIN cameras cam ON cam.camera_id=d.camera_id
                              ORDER BY a.created_at DESC LIMIT %s''', (limit,))
        else:
            cursor.execute('''SELECT a.alert_id, c.full_name, cam.camera_name, cam.zone, a.status,
                              a.priority, a.created_at, a.verified_at
                              FROM alerts a JOIN match_candidates mc ON mc.candidate_id=a.candidate_id
                              JOIN criminals c ON c.criminal_id=mc.criminal_id
                              JOIN detections d ON d.detection_id=mc.detection_id
                              LEFT JOIN cameras cam ON cam.camera_id=d.camera_id
                              WHERE a.assigned_officer_id=%s ORDER BY a.created_at DESC LIMIT %s''', (current_user['officer_id'], limit))
        return {'history': [{'alert_id': r[0], 'candidate_name': r[1], 'camera_name': r[2], 'zone': r[3], 'status': r[4], 'priority': r[5], 'created_at': r[6], 'verified_at': r[7]} for r in cursor.fetchall()]}
    finally:
        cursor.close(); connection.close()


class ZoneCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    location: Optional[str] = Field(default=None, max_length=255)
    city: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    pincode: Optional[str] = Field(default=None, max_length=20)
    country: Optional[str] = Field(default=None, max_length=100)

@app.get('/api/zones')
def list_zones(current_user=Depends(get_current_user)):
    connection = open_database(); cursor = connection.cursor()
    try:
        cursor.execute('SELECT zone_id, name, location, city, state, pincode, country, is_active FROM zones WHERE is_active=TRUE ORDER BY name')
        return {'zones': [{'zone_id':r[0], 'name':r[1], 'location':r[2], 'city':r[3], 'state':r[4], 'pincode':r[5], 'country':r[6], 'is_active':r[7]} for r in cursor.fetchall()]}
    finally: cursor.close(); connection.close()

@app.post('/api/zones', status_code=201)
def create_zone(request: ZoneCreateRequest, current_user=Depends(require_admin)):
    connection = open_database(); cursor = connection.cursor()
    try:
        cursor.execute('INSERT INTO zones (name, location, city, state, pincode, country) VALUES (%s,%s,%s,%s,%s,%s) RETURNING zone_id,name,location,city,state,pincode,country', (request.name.strip(),request.location,request.city,request.state,request.pincode,request.country))
        r=cursor.fetchone(); write_audit(cursor,current_user['officer_id'],'zone.created','zone',r[0],{'name':r[1]}); connection.commit()
        return {'zone': {'zone_id':r[0],'name':r[1],'location':r[2],'city':r[3],'state':r[4],'pincode':r[5],'country':r[6]}}
    except psycopg2.IntegrityError:
        connection.rollback(); raise HTTPException(status_code=409,detail='Zone name already exists')
    except Exception: connection.rollback(); raise
    finally: cursor.close(); connection.close()

@app.get('/api/settings')
def get_settings(current_user=Depends(get_current_user)):
    connection=open_database(); cursor=connection.cursor()
    try:
        cursor.execute('SELECT settings FROM officer_settings WHERE officer_id=%s',(current_user['officer_id'],)); row=cursor.fetchone()
        return {'settings': row[0] if row else {'notifications':True,'alerts':True,'sound':False,'autoRefresh':True}}
    finally: cursor.close(); connection.close()

@app.put('/api/settings')
def save_settings(request: dict, current_user=Depends(get_current_user)):
    allowed={'notifications','alerts','sound','autoRefresh'}
    if set(request)-allowed or any(not isinstance(v,bool) for v in request.values()):
        raise HTTPException(status_code=400,detail='Settings payload is invalid')
    connection=open_database(); cursor=connection.cursor()
    try:
        cursor.execute("""INSERT INTO officer_settings (officer_id,settings,updated_at) VALUES (%s,%s::jsonb,CURRENT_TIMESTAMP)
                          ON CONFLICT (officer_id) DO UPDATE SET settings=EXCLUDED.settings,updated_at=CURRENT_TIMESTAMP""", (current_user['officer_id'],__import__('json').dumps(request)))
        write_audit(cursor,current_user['officer_id'],'settings.updated','settings',current_user['officer_id'],request); connection.commit()
        return {'settings':request,'message':'Settings saved'}
    except Exception: connection.rollback(); raise
    finally: cursor.close(); connection.close()


class AlertStatusRequest(BaseModel):
    status: str = Field(..., pattern='^(acknowledged|pending)$')

@app.patch('/api/alerts/{alert_id}/status')
def update_alert_status(alert_id: int, request: AlertStatusRequest, current_user=Depends(get_current_user)):
    connection=open_database(); cursor=connection.cursor()
    try:
        cursor.execute('SELECT assigned_officer_id FROM alerts WHERE alert_id=%s FOR UPDATE',(alert_id,)); row=cursor.fetchone()
        if not row: raise HTTPException(status_code=404,detail='Alert not found')
        if current_user['role'].lower() != 'admin' and row[0] != current_user['officer_id']:
            raise HTTPException(status_code=403,detail='You can update only your assigned alerts')
        cursor.execute("UPDATE alerts SET status=%s WHERE alert_id=%s AND LOWER(status) <> 'verified' RETURNING alert_id,status", (request.status,alert_id)); updated=cursor.fetchone()
        if not updated: raise HTTPException(status_code=409,detail='Verified alerts cannot be reopened or acknowledged')
        write_audit(cursor,current_user['officer_id'],'alert.status_changed','alert',alert_id,{'status':request.status}); connection.commit()
        return {'alert_id':updated[0],'status':updated[1]}
    except Exception: connection.rollback(); raise
    finally: cursor.close(); connection.close()
