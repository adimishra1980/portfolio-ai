
import asyncio
import json
import logging
from collections.abc import AsyncIterator

from groq import AsyncGroq


logger = logging.getLogger(__name__)


def format_sse(event: str, data: dict[str, str]) -> str:
    return (
        f"event: {event}\n"
        f"data: {json.dumps(data, ensure_ascii=False)}\n\n"
    )


async def stream_chat_response(
    client: AsyncGroq,
    model: str,
    messages: list[dict[str, str]],
) -> AsyncIterator[str]:

    try:
        async with asyncio.timeout(90):

            stream = await client.chat.completions.create(
                model=model,
                messages=messages,
                stream=True,
                max_completion_tokens=1024,
            )

            async for chunk in stream:

                if not chunk.choices:
                    continue

                content = chunk.choices[0].delta.content

                if content:
                    yield format_sse(
                        "token",
                        {"content": content},
                    )

        yield format_sse("done", {})

    except TimeoutError:
        logger.warning("Groq response exceeded the generation timeout.")

        yield format_sse(
            "error",
            {
                "message": (
                    "The response took too long. "
                    "Please try again."
                )
            },
        )

    except Exception:
        logger.exception("Groq streaming request failed.")

        yield format_sse(
            "error",
            {
                "message": (
                    "The AI service is temporarily unavailable. "
                    "Please try again."
                )
            },
        )
