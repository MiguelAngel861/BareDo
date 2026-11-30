"""make due_date nullable on tasks table

Revision ID: 1785960004
Revises: 1785960003
Create Date: 2026-11-30 00:00:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "1785960004"
down_revision: str | Sequence[str] | None = "1785960003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("tasks") as batch_op:
        batch_op.alter_column(
            "due_date",
            existing_type=sa.DateTime(),
            nullable=True,
            server_default=None,
        )


def downgrade() -> None:
    op.execute("UPDATE tasks SET due_date = CURRENT_TIMESTAMP WHERE due_date IS NULL")
    with op.batch_alter_table("tasks") as batch_op:
        batch_op.alter_column(
            "due_date",
            existing_type=sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_DATE"),
        )
