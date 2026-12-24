import os
from .base import *  # noqa: F401, F403

DEBUG = True
RECAPTCHA_BYPASS_FOR_TESTS = os.environ.get("RECAPTCHA_BYPASS_FOR_TESTS", "").lower() in (
    "1",
    "true",
    "yes",
)
