"""add indexes on tasks(user_id, deleted_at) and task_tags(tag_id)

Revision ID: 1785960005
Revises: 1785960004
Create Date: 2026-12-15 00:00:00.000000

"""

from collections.abc import Sequence

from alembic import op

revision: str = "1785960005"
down_revision: str | Sequence[str] | None = "1785960004"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_index("ix_tasks_user_deleted", "tasks", ["user_id", "deleted_at"])
    op.create_index("ix_task_tags_tag_id", "task_tags", ["tag_id"])


def downgrade() -> None:
    op.drop_index("ix_task_tags_tag_id", table_name="task_tags")
    op.drop_index("ix_tasks_user_deleted", table_name="tasks")
