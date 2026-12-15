import pytest

from app.errors.exceptions import DataValidationError
from app.services.tags_service import TagsService
from tests.conftest import unique_user


@pytest.fixture
def tags_service():
    return TagsService()


def test_create_tag_normalizes_name(tags_service, make_user):
    user = make_user(**unique_user())
    tag = tags_service.create_tag("   BugFix   ", user.user_id)

    assert tag.name == "bugfix"
    assert tag.user_id == user.user_id


def test_create_tag_empty_raises_validation_error(tags_service, make_user):
    user = make_user(**unique_user())
    with pytest.raises(DataValidationError):
        tags_service.create_tag("   ", user.user_id)


def test_update_tag_normalizes_name(tags_service, make_user):
    user = make_user(**unique_user())
    tag = tags_service.create_tag("original", user.user_id)

    updated = tags_service.update_tag(tag.tag_id, "  Renamed  ", user.user_id)
    assert updated.name == "renamed"
    assert updated.tag_id == tag.tag_id
