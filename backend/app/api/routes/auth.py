from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    success: bool
    message: str
    token: str | None = None
    user: dict | None = None


# Mock users for testing
MOCK_USERS = {
    "admin": {"password": "admin123", "name": "Administrator", "role": "admin"},
    "user": {"password": "user123", "name": "Test User", "role": "user"},
}


@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest) -> LoginResponse:
    """Login endpoint for authentication"""

    # Validate input
    if not request.username or not request.password:
        raise HTTPException(status_code=400, detail="Username and password are required")

    # Check if user exists
    user_data = MOCK_USERS.get(request.username)

    if not user_data:
        return LoginResponse(
            success=False,
            message="Invalid username or password",
            token=None,
            user=None
        )

    # Verify password
    if user_data["password"] != request.password:
        return LoginResponse(
            success=False,
            message="Invalid username or password",
            token=None,
            user=None
        )

    # Login successful - return mock token
    return LoginResponse(
        success=True,
        message="Login successful",
        token=f"mock_token_{request.username}",
        user={
            "username": request.username,
            "name": user_data["name"],
            "role": user_data["role"]
        }
    )
