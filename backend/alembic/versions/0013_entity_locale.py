"""Idioma de l’entitat (ADR 0028). Les entitats existents continuen en català."""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0013_entity_locale"
down_revision: str | Sequence[str] | None = "0012_notification_center_push"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "entities",
        sa.Column("locale", sa.String(length=8), nullable=False, server_default="ca"),
    )


def downgrade() -> None:
    op.drop_column("entities", "locale")
