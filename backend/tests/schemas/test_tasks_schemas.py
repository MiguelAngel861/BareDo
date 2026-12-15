import pytest
from pydantic import ValidationError

from app.api.v1.schemas.tasks_schemas import TaskListQuery, TaskPatch


def test_completed_empty_query_means_no_filter():
    assert TaskListQuery(completed="").completed is None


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
