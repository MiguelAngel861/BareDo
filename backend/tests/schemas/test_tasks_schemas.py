import pytest
from pydantic import ValidationError

from app.api.v1.schemas.tasks_schemas import TaskCreate, TaskListQuery, TaskPatch


def test_completed_empty_query_means_no_filter():
    assert TaskListQuery(completed="").completed is None


def test_completed_bool_strings_are_coerced_by_pydantic():
    assert TaskListQuery(completed="true").completed is True
    assert TaskListQuery(completed="False").completed is False
    assert TaskListQuery(completed="1").completed is True


def test_completed_invalid_value_rejected():
    with pytest.raises(ValidationError):
        TaskListQuery(completed="maybe")


def test_tag_ids_list_format_parsed_to_ints():
    assert TaskListQuery(tag_ids=["1", "2", "3"]).tag_ids == [1, 2, 3]


def test_tag_ids_empty_items_mean_no_filter():
    assert TaskListQuery(tag_ids=[""]).tag_ids is None
    assert TaskListQuery(tag_ids=["", " "]).tag_ids is None


def test_tag_ids_invalid_item_rejected():
    with pytest.raises(ValidationError):
        TaskListQuery(tag_ids=["1", "abc"])


def test_tag_ids_comma_string_rejected_list_format_only():
    with pytest.raises(ValidationError):
        TaskListQuery(tag_ids="5,7")


def test_task_patch_rejects_explicit_null_on_non_nullable_fields():
    for field in ("title", "description", "completed", "priority_id"):
        with pytest.raises(ValidationError):
            TaskPatch(**{field: None})
    assert TaskPatch(due_date=None).due_date is None


def test_task_create_limits_subtasks_count():
    with pytest.raises(ValidationError):
        TaskCreate(title="Valid title", subtasks=[{"title": f"s{i}"} for i in range(51)])


def test_task_title_strips_whitespace_and_rejects_blank():
    with pytest.raises(ValidationError):
        TaskCreate(title="     ")
    assert TaskCreate(title="  Valid title  ").title == "Valid title"


def test_task_create_rejects_blank_inline_subtask():
    with pytest.raises(ValidationError):
        TaskCreate(title="Valid title", subtasks=[{"title": "   "}])
