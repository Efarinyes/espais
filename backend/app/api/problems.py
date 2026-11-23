"""Errors HTTP amb missatge traduït a l’idioma de la petició (ADR 0028).

`problem(status, origen)` crea l’error; el missatge es tradueix en respondre, quan ja se sap
l’idioma. La resposta porta `detail` (text per a la persona) i `code` (clau estable).
"""

from __future__ import annotations

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse

from app.api.locale import request_locale
from app.domain.errors import CodedError
from app.i18n import CATALEGS, translate


class ApiProblem(HTTPException):
    def __init__(self, status_code: int, code: str, fallback: str = "", **params: object) -> None:
        super().__init__(status_code=status_code, detail=fallback or code)
        self.code = code
        self.params = params

    def message(self, locale: str) -> str:
        if self.code in CATALEGS["ca"]:
            return translate(locale, self.code, **self.params)
        return str(self.detail)


def problem(status_code: int, origin: Exception | str, **params: object) -> ApiProblem:
    """`origin` és un error de domini amb `code` o directament una clau del catàleg."""
    if isinstance(origin, str):
        return ApiProblem(status_code, origin, **params)
    code = origin.code if isinstance(origin, CodedError) else ""
    return ApiProblem(status_code, code, str(origin), **params)


def handle_problem(request: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, ApiProblem)
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.message(request_locale(request)), "code": exc.code},
        headers=exc.headers,
    )
