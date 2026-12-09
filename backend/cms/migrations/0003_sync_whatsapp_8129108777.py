import re
from django.db import migrations


TARGET_PHONE = "+91 81291 08777"
TARGET_WA_DIGITS = "918129108777"
TARGET_WA_URL = "https://wa.me/918129108777"
LEGACY_NUMBERS = ("8281865244", "7994199902", "744919482")


def _digits(value):
    return re.sub(r"\D+", "", str(value or ""))


def sync_whatsapp_and_helplines(apps, schema_editor):
    SiteText = apps.get_model("cms", "SiteText")
    ContentItem = apps.get_model("cms", "ContentItem")

    for row in SiteText.objects.filter(
        key__in=["site.contact.whatsapp", "site.contact.phone1", "site.contact.phone2"]
    ):
        digits = _digits(row.value)
        if row.key == "site.contact.whatsapp":
            if (
                not digits
                or any(leg in digits for leg in LEGACY_NUMBERS)
                or row.value.strip() != TARGET_WA_DIGITS
            ):
                if digits == "918129108777" or digits == "8129108777" or any(leg in digits for leg in LEGACY_NUMBERS):
                    row.value = TARGET_WA_DIGITS
                    row.save(update_fields=["value"])
                elif digits and digits != row.value.strip():
                    # Strip '+' and spaces so wa.me works on desktop web & iOS Safari
                    if len(digits) == 10 and digits[0] in "6789":
                        digits = f"91{digits}"
                    row.value = digits
                    row.save(update_fields=["value"])
        elif any(leg in digits for leg in LEGACY_NUMBERS):
            row.value = TARGET_PHONE
            row.save(update_fields=["value"])

    for item in ContentItem.objects.filter(list_key="helplines"):
        payload = dict(item.payload or {})
        changed = False
        phone_digits = _digits(payload.get("phone"))
        link_digits = _digits(payload.get("link"))

        if any(leg in phone_digits for leg in LEGACY_NUMBERS):
            payload["phone"] = TARGET_PHONE
            phone_digits = TARGET_WA_DIGITS
            changed = True

        if any(leg in link_digits for leg in LEGACY_NUMBERS) or (
            phone_digits == TARGET_WA_DIGITS and link_digits != TARGET_WA_DIGITS
        ):
            payload["link"] = TARGET_WA_URL
            changed = True

        if changed:
            item.payload = payload
            item.save(update_fields=["payload"])


class Migration(migrations.Migration):

    dependencies = [
        ("cms", "0002_course_internship_to_benefits"),
    ]

    operations = [
        migrations.RunPython(sync_whatsapp_and_helplines, migrations.RunPython.noop),
    ]
