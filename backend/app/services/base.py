from app.core.db import transactional
from app.core.extensions import db
from app.errors.exceptions import DatabaseError, DomainError
from app.repositories.base import BaseRepository


class BaseService:
    @property
    def repository_class(self) -> type[BaseRepository]:
        raise NotImplementedError("Subclasses must define repository_class")

    def _get_repo(self, session) -> BaseRepository:
        return self.repository_class(session)

    def _execute_read(self, fn):
        repo = self._get_repo(db.session)
        try:
            return fn(repo)
        except DomainError:
            raise
        except Exception as exc:
            db.session.rollback()
            raise DatabaseError(str(exc)) from exc

    def _execute_in_transaction(self, fn):
        with transactional() as session:
            repo = self._get_repo(session)
            try:
                return fn(repo)
            except DomainError:
                raise
            except Exception as exc:
                raise DatabaseError(str(exc)) from exc
