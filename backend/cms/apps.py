import logging

from django.apps import AppConfig
from django.conf import settings

logger = logging.getLogger("zeakus_backend")


class CmsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "cms"
    verbose_name = "Zeakus Website CMS"

    def ready(self):
        from . import signals  # noqa: F401

        r2_ready = all(
            [
                getattr(settings, "R2_ACCESS_KEY_ID", None),
                getattr(settings, "R2_SECRET_ACCESS_KEY", None),
                getattr(settings, "R2_BUCKET_NAME", None),
                getattr(settings, "R2_ENDPOINT_URL", None),
            ]
        )
        if not settings.DEBUG and not r2_ready:
            logger.warning(
                "Cloudflare R2 is not configured while DEBUG=False; uploaded media uses local ephemeral disk."
            )
