from uuid import UUID

from sqlalchemy import CheckConstraint, Text, UniqueConstraint

from app.db.base import Base
from app.models import User


def test_user_model_is_in_alembic_metadata() -> None:
    assert User.__table__ is Base.metadata.tables["users"]


def test_user_columns_and_constraints_match_global_identity_design() -> None:
    table = User.__table__

    assert isinstance(table.c.id.type.python_type, type)
    assert table.c.id.type.python_type is UUID
    assert table.c.full_name.type.length == 120
    assert table.c.email.type.length == 320
    assert isinstance(table.c.password_hash.type, Text)
    assert table.c.email_verified_at.type.timezone
    assert table.c.created_at.type.timezone
    assert table.c.updated_at.type.timezone
    assert table.c.id.primary_key
    assert all(
        table.c[column].nullable is False
        for column in (
            "id",
            "full_name",
            "email",
            "password_hash",
            "is_active",
            "created_at",
            "updated_at",
        )
    )
    assert table.c.email_verified_at.nullable
    assert table.c.is_active.server_default.arg.text == "true"
    assert table.c.id.server_default.arg.text == "gen_random_uuid()"
    assert table.c.created_at.server_default is not None
    assert table.c.updated_at.onupdate is not None
    assert any(
        isinstance(constraint, UniqueConstraint)
        and constraint.name == "uq_users_email"
        for constraint in table.constraints
    )
    assert any(
        isinstance(constraint, CheckConstraint)
        and constraint.name == "ck_users_email_normalized"
        for constraint in table.constraints
    )
