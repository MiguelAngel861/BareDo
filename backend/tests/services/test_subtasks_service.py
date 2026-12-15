import pytest

from app.errors.exceptions import DataValidationError, NotFoundError
from app.services.subtasks_service import SubtasksService
from tests.conftest import unique_user


@pytest.fixture
def subtasks_service():
    return SubtasksService()


def test_create_subtask_validation_error(subtasks_service, make_user, make_task):
    user = make_user(**unique_user())
    task = make_task(user.user_id)

    with pytest.raises(DataValidationError):
        subtasks_service.create_subtask(
            task_id=task.task_id,
            subtask_data={"title": ""},
            user_id=user.user_id,
        )


def test_create_subtask_wrong_user(subtasks_service, make_user, make_task):
    user1 = make_user(**unique_user())
    user2 = make_user(**unique_user())
    task = make_task(user1.user_id)

    with pytest.raises(NotFoundError):
        subtasks_service.create_subtask(
            task_id=task.task_id,
            subtask_data={"title": "Unauthorized"},
            user_id=user2.user_id,
        )


def test_update_subtask_not_found(subtasks_service, make_user, make_task):
    user = make_user(**unique_user())
    task = make_task(user.user_id)

    with pytest.raises(NotFoundError):
        subtasks_service.update_subtask(task.task_id, 9999, {"completed": True}, user.user_id)
