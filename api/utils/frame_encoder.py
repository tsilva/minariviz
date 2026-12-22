import struct

import numpy as np
from simplejpeg import encode_jpeg


class UnsupportedFrameShapeError(ValueError):
    """Raised when an observation cannot be represented as an image frame."""


def encode_frame_batch(frames: np.ndarray, quality: int = 75) -> bytes:
    """Encode a batch of frames as length-prefixed JPEGs.

    Each frame is encoded as: [4-byte uint32 length][JPEG bytes]
    Frames are concatenated into a single binary blob.

    Args:
        frames: Array of shape (N, H, W) for grayscale or (N, H, W, 3) for RGB.
        quality: JPEG quality 1-100.

    Returns:
        Concatenated binary data with length-prefixed JPEG frames.
    """
    parts: list[bytes] = []

    for i in range(frames.shape[0]):
        frame = frames[i]

        if frame.ndim == 2:
            frame = frame[:, :, None]
        if frame.ndim != 3 or frame.shape[2] not in (1, 3, 4):
            raise UnsupportedFrameShapeError(
                "Observation frames must be 2D grayscale or 3D image arrays; "
                f"got frame shape {frame.shape}"
            )

        # Match the existing JPEG output by dropping alpha without compositing.
        gray = frame.shape[2] == 1
        jpeg_bytes = encode_jpeg(
            np.ascontiguousarray(frame[:, :, :3]),
            quality=quality,
            colorspace="GRAY" if gray else "RGB",
            colorsubsampling="Gray" if gray else "420",
        )

        parts.append(struct.pack("<I", len(jpeg_bytes)))
        parts.append(jpeg_bytes)

    return b"".join(parts)
