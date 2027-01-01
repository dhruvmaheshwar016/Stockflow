import pytest

from app.core.config import Settings


def test_database_url_can_be_configured_from_environment(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv(
        "DATABASE_URL",
        "postgresql+asyncpg://test:test@localhost:5432/test_db",
    )

    assert (
        Settings().database_url
        == "postgresql+asyncpg://test:test@localhost:5432/test_db"
    )
