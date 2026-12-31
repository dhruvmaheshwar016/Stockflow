from collections.abc import AsyncGenerator

import pytest
from fastapi.testclient import TestClient

from app.db.session import get_db
from app.main import app


class FakeSession:
    def __init__(self) -> None:
        self.executed = False

    async def execute(self, statement: object) -> None:
        assert str(statement) == "SELECT 1"
        self.executed = True


@pytest.fixture
def fake_session() -> FakeSession:
    return FakeSession()


@pytest.fixture
def client(fake_session: FakeSession) -> TestClient:
    async def override_get_db() -> AsyncGenerator[FakeSession, None]:
        yield fake_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.pop(get_db, None)


def test_root_endpoint(client: TestClient) -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {"name": "Stockflow API", "status": "ok"}


def test_health_endpoint_checks_database(
    client: TestClient,
    fake_session: FakeSession,
) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}
    assert fake_session.executed


@pytest.mark.asyncio
async def test_get_db_closes_session_after_request(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import app.db.session as db_session

    class SessionContext:
        closed = False

        async def __aenter__(self) -> "SessionContext":
            return self

        async def __aexit__(self, *args: object) -> None:
            self.closed = True

    session_context = SessionContext()
    monkeypatch.setattr(db_session, "SessionLocal", lambda: session_context)
    dependency = db_session.get_db()

    assert await anext(dependency) is session_context
    await dependency.aclose()

    assert session_context.closed
