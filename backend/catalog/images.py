"""Photo checks. The type is read from the file content, not from its name."""

from common.errors import InvalidInput

MAX_BYTES = 2 * 1024 * 1024


def image_type(data: bytes) -> str:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    raise InvalidInput("La photo doit être au format JPG, PNG ou WebP.")
