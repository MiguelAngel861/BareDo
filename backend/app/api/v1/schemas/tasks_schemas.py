from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

from app.api.v1.schemas.subtasks_schemas import SubtaskBody, SubtaskCreate
from app.api.v1.schemas.tags_schemas import TagBody

TaskTitle = Annotated[str, StringConstraints(strip_whitespace=True, min_length=5, max_length=40)]


class TaskBase(BaseModel):
    title: TaskTitle
    description: str = Field(default="", min_length=0, max_length=500)
    priority_id: int = Field(default=3, ge=1, le=5)


class TaskBody(TaskBase):
    task_id: int
    user_id: int
    completed: bool
    due_date: datetime | None = None
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None = None
    tags: list[TagBody] = Field(default_factory=list)
    subtasks: list[SubtaskBody] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True, extra="forbid")

    @field_validator("description", mode="before")
    @classmethod
    def _null_description_to_empty(cls, v):
        # Filas viejas pueden tener description NULL; la API siempre devuelve string.
        return "" if v is None else v


class TaskResponse(BaseModel):
    tasks: list[TaskBody]
    meta: dict

    model_config = ConfigDict(from_attributes=True, extra="forbid")


class TaskCreate(TaskBase):
    completed: bool = Field(default=False)
    due_date: datetime | None = None
    tag_ids: list[int] | None = Field(default=None, max_length=7)
    subtasks: list[SubtaskCreate] | None = Field(default=None, max_length=50)

    model_config = ConfigDict(extra="forbid")


class TaskUpdate(TaskBase):
    completed: bool
    due_date: datetime | None = None
    tag_ids: list[int] | None = Field(default=None, max_length=7)

    model_config = ConfigDict(extra="forbid")


class TaskPatch(BaseModel):
    title: TaskTitle | None = None
    description: str | None = Field(default=None, min_length=0, max_length=500)
    completed: bool | None = None
    priority_id: int | None = Field(default=None, ge=1, le=5)
    due_date: datetime | None = None
    tag_ids: list[int] | None = Field(default=None, max_length=7)

    model_config = ConfigDict(extra="forbid")

    @field_validator("title", "description", "completed", "priority_id")
    @classmethod
    def _reject_explicit_null(cls, v):
        if v is None:
            raise ValueError("Field cannot be null")
        return v


class TaskListQuery(BaseModel):
    page: int = Field(default=1, ge=1)
    per_page: int = Field(default=100, ge=1, le=100)
    sort: str | None = None
    title: str | None = None
    description: str | None = None
    completed: bool | None = None
    priority_id: int | None = Field(default=None, ge=1, le=5)
    tag_ids: list[int] | None = None

    model_config = ConfigDict(extra="forbid")

    @field_validator("completed", mode="before")
    @classmethod
    def validate_completed(cls, v):
        # "" en query string significa "sin filtro"; el resto lo coacciona Pydantic.
        if v == "":
            return None
        return v

    @field_validator("title", mode="before")
    @classmethod
    def validate_title(cls, v):
        if isinstance(v, str) and v.strip() == "":
            return None
        return v

    @field_validator("tag_ids", mode="before")
    @classmethod
    def parse_tag_ids(cls, v):
        # Formato lista: ?tag_ids=5&tag_ids=7; vacio significa sin filtro.
        if v is None:
            return None
        parsed = [int(i) for i in v if str(i).strip()]
        return parsed or None


class TaskPath(BaseModel):
    task_id: int = Field(description="ID of the task")


class TrashCountResponse(BaseModel):
    count: int

    model_config = ConfigDict(extra="forbid")


class TrashListQuery(BaseModel):
    page: int = Field(default=1, ge=1)
    per_page: int = Field(default=100, ge=1, le=100)
    sort: str | None = None

    model_config = ConfigDict(extra="forbid")
