# small sliding-window rate limiter. No additional dependency is necessary
import asyncio
from collections import deque
from math import ceil
from time import monotonic

from fastapi import HTTPException


class InMemoryChatRateLimiter:
    def __init__(
        self,
        per_minute: int = 10,
        per_hour: int = 60,
    ):
        self.per_minute = per_minute
        self.per_hour = per_hour

        self._requests: dict[str, deque[float]] = {}
        self._lock = asyncio.Lock()
        self._checks = 0

    async def check(self, client_ip: str) -> None:
        now = monotonic()

        async with self._lock:
            timestamps = self._requests.setdefault(
                client_ip,
                deque(),
            )

            # Remove requests older than one hour.
            while timestamps and now - timestamps[0] >= 3600:
                timestamps.popleft()

            # Check the minute limit.
            minute_requests = [
                timestamp
                for timestamp in timestamps
                if now - timestamp < 60
            ]

            retry_after = 0

            if len(minute_requests) >= self.per_minute:
                oldest = minute_requests[-self.per_minute]

                retry_after = max(
                    retry_after,
                    ceil(60 - (now - oldest)),
                )

            # Check the hourly limit.
            if len(timestamps) >= self.per_hour:
                oldest = timestamps[-self.per_hour]

                retry_after = max(
                    retry_after,
                    ceil(3600 - (now - oldest)),
                )

            if retry_after:
                raise HTTPException(
                    status_code=429,
                    detail=(
                        "Too many requests. "
                        "Please wait before trying again."
                    ),
                    headers={
                        "Retry-After": str(retry_after),
                    },
                )

            # Record this request.
            timestamps.append(now)

            # Periodically remove inactive IPs to prevent
            # unbounded growth of the in-memory dictionary.
            self._checks += 1

            if self._checks % 256 == 0:
                self._cleanup(now)

    def _cleanup(self, now: float) -> None:
        for client_ip, timestamps in list(self._requests.items()):
            while timestamps and now - timestamps[0] >= 3600:
                timestamps.popleft()

            if not timestamps:
                del self._requests[client_ip]
