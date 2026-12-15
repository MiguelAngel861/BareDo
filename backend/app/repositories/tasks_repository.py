from sqlalchemy import Select, delete, exists, func, select, update

from app.models.task_tags import TaskTags
from app.models.tasks import Tasks
from app.repositories.base import BaseRepository


class TasksRepository(BaseRepository[Tasks]):
    sortable_columns = {
        "due_date": Tasks.due_date,
        "completed": Tasks.completed,
        "priority_id": Tasks.priority_id,
        "created_at": Tasks.created_at,
        "deleted_at": Tasks.deleted_at,
    }

    def __init__(self, session) -> None:
        super().__init__(session, Tasks)

    def apply_filters(self, stmt: Select, filters: dict) -> Select:
        if not filters:
            return stmt.where(Tasks.deleted_at.is_(None))

        if filters.get("in_trash") is True:
            stmt = stmt.where(Tasks.deleted_at.is_not(None))
        else:
            stmt = stmt.where(Tasks.deleted_at.is_(None))

        for column, key in ((Tasks.title, "title"), (Tasks.description, "description")):
            if value := filters.get(key):
                escaped = value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
                stmt = stmt.where(column.ilike(f"%{escaped}%", escape="\\"))

        completed = filters.get("completed")
        if completed is not None:
            stmt = stmt.where(Tasks.completed == completed)

        priority_id = filters.get("priority_id")
        if priority_id is not None:
            stmt = stmt.where(Tasks.priority_id == priority_id)

        tag_ids = filters.get("tag_ids")
        if tag_ids:
            stmt = stmt.where(
                exists(
                    select(1).where(
                        TaskTags.task_id == Tasks.task_id,
                        TaskTags.tag_id.in_(tag_ids),
                    )
                )
            )

        return stmt

    def active_exists(self, task_id: int, user_id: int) -> bool:
        stmt = select(Tasks.task_id).where(
            Tasks.task_id == task_id,
            Tasks.user_id == user_id,
            Tasks.deleted_at.is_(None),
        )
        return self.session.scalar(stmt) is not None

    def get_active_by_id(self, task_id: int, user_id: int) -> Tasks | None:
        stmt = select(Tasks).where(
            Tasks.task_id == task_id,
            Tasks.user_id == user_id,
            Tasks.deleted_at.is_(None),
        )
        return self.session.scalar(stmt)

    def get_trash_by_id(self, task_id: int, user_id: int) -> Tasks | None:
        stmt = select(Tasks).where(
            Tasks.task_id == task_id,
            Tasks.user_id == user_id,
            Tasks.deleted_at.is_not(None),
        )
        return self.session.scalar(stmt)

    def soft_delete(self, task_id: int, user_id: int) -> bool:
        stmt = (
            update(Tasks)
            .where(
                Tasks.task_id == task_id,
                Tasks.user_id == user_id,
                Tasks.deleted_at.is_(None),
            )
            .values(deleted_at=func.now())
        )
        return self.session.execute(stmt).rowcount > 0

    def restore(self, task_id: int, user_id: int) -> Tasks | None:
        task = self.get_trash_by_id(task_id, user_id)
        if not task:
            return None
        task.deleted_at = None
        return task

    def hard_delete(self, task_id: int, user_id: int) -> bool:
        stmt = delete(Tasks).where(
            Tasks.task_id == task_id,
            Tasks.user_id == user_id,
            Tasks.deleted_at.is_not(None),
        )
        return self.session.execute(stmt).rowcount > 0

    def empty_trash(self, user_id: int) -> int:
        stmt = delete(Tasks).where(Tasks.user_id == user_id, Tasks.deleted_at.is_not(None))
        result = self.session.execute(stmt)
        return result.rowcount

    def count_trash(self, user_id: int) -> int:
        stmt = select(func.count(Tasks.task_id)).where(
            Tasks.user_id == user_id, Tasks.deleted_at.is_not(None)
        )
        return self.session.scalar(stmt) or 0
