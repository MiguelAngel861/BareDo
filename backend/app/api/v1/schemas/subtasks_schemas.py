from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

SubtaskTitle = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)
]


class SubtaskBase(BaseModel):
    title: SubtaskTitle


class SubtaskCreate(SubtaskBase):
    completed: bool = Field(default=False)

    model_config = ConfigDict(extra="forbid")


class SubtaskUpdate(BaseModel):
    title: SubtaskTitle | None = None
    completed: bool | None = None

    model_config = ConfigDict(extra="forbid")


class SubtaskBody(SubtaskBase):
    subtask_id: int
    task_id: int
    completed: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True, extra="forbid")


class SubtaskPath(BaseModel):
    task_id: int = Field(description="ID of the parent task")
    subtask_id: int = Field(description="ID of the subtask")


class SubtaskListResponse(BaseModel):
    subtasks: list[SubtaskBody]

    model_config = ConfigDict(from_attributes=True, extra="forbid")
