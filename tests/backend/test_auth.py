import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_auth_registration_and_login():
    test_email = "tester@3ddevops.io"
    # 1. Register new user
    reg_res = client.post("/api/auth/register", json={
        "name": "Alex Tester",
        "email": test_email,
        "password": "secretpassword123",
        "role": "Lead 3D Technical Artist"
    })
    # If already exists from previous runs, it will be 400, else 200
    assert reg_res.status_code in [200, 400]
    if reg_res.status_code == 200:
        data = reg_res.json()
        assert data["success"] is True
        assert data["user"]["email"] == test_email

    # 2. Login with correct password
    login_res = client.post("/api/auth/login", json={
        "email": test_email,
        "password": "secretpassword123"
    })
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert login_data["success"] is True
    assert "token" in login_data
    assert login_data["user"]["email"] == test_email

    # 3. Login with invalid password
    bad_login = client.post("/api/auth/login", json={
        "email": test_email,
        "password": "wrongpassword"
    })
    assert bad_login.status_code == 401
