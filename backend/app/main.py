"""Fàbrica de l’app FastAPI. Els routers no calculen negoci."""

import asyncio
import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager, suppress
from datetime import datetime

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import sessionmaker

from app.adapters.access_log import protegeix_log_acces
from app.adapters.login_challenges import LoginChallengeStore
from app.adapters.login_socket import LoginHub, bind_login_socket
from app.adapters.maintenance import run_archived_notification_purge_loop
from app.adapters.sqlalchemy.schema import bootstrap_session_factory
from app.adapters.public_origin import origens_socket
from app.adapters.system import SystemClock
from app.adapters.tokens import HmacTokenIssuer, session_secret
from app.adapters.webpush import vapid_config_from_env
from app.api.analisi import router as analisi_router
from app.api.avisos import router as avisos_router
from app.api.entity import router as entity_router
from app.api.health import router as health_router
from app.api.invitations import router as invitations_router
from app.api.problems import ApiProblem, handle_problem
from app.api.push import router as push_router
from app.api.recovery import router as recovery_router
from app.api.register import router as register_router
from app.api.reserves import router as reserves_router
from app.api.session import router as session_router
from app.api.spaces import router as spaces_router
from app.ports.identity import TokenIssuer


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncIterator[None]:
    if getattr(application.state, "session_factory", None) is None:
        application.state.session_factory = bootstrap_session_factory()
    stop = asyncio.Event()
    task: asyncio.Task[None] | None = None
    if getattr(application.state, "enable_maintenance", False):
        task = asyncio.create_task(
            run_archived_notification_purge_loop(application.state.session_factory, stop)
        )
    try:
        yield
    finally:
        stop.set()
        if task is not None:
            task.cancel()
            with suppress(asyncio.CancelledError):
                await task


def _documentacio_oberta() -> bool:
    return os.environ.get("ESPAIS_ENV") != "production"


def create_app(
    *,
    session_factory: sessionmaker | None = None,
    token_issuer: TokenIssuer | None = None,
    enable_maintenance: bool = False,
) -> FastAPI:
    protegeix_log_acces()
    documentacio = _documentacio_oberta()
    application = FastAPI(
        title="Espais",
        lifespan=lifespan,
        docs_url="/docs" if documentacio else None,
        redoc_url="/redoc" if documentacio else None,
        openapi_url="/openapi.json" if documentacio else None,
    )
    application.add_exception_handler(ApiProblem, handle_problem)
    application.state.session_factory = session_factory
    application.state.enable_maintenance = enable_maintenance
    application.state.push_config = vapid_config_from_env()
    application.state.token_issuer = token_issuer or HmacTokenIssuer(
        session_secret(),
        SystemClock(),
    )
    hub = LoginHub()
    challenges = LoginChallengeStore()
    sio = socketio.AsyncServer(
        async_mode="asgi",
        logger=False,
        engineio_logger=False,
        cors_allowed_origins=origens_socket(),
    )
    application.state.login_hub = hub
    application.state.login_challenges = challenges
    application.state.sio = sio

    def _ara() -> datetime:
        clock = getattr(application.state, "clock", None)
        if clock is None:
            return SystemClock().now()
        return clock.now()

    bind_login_socket(sio, hub, challenges, _ara)
    application.state.asgi = socketio.ASGIApp(sio, other_asgi_app=application)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.include_router(health_router)
    application.include_router(register_router)
    application.include_router(recovery_router)
    application.include_router(session_router)
    application.include_router(entity_router)
    application.include_router(invitations_router)
    application.include_router(spaces_router)
    application.include_router(reserves_router)
    application.include_router(avisos_router)
    application.include_router(push_router)
    application.include_router(analisi_router)
    return application


app = create_app(enable_maintenance=True).state.asgi
