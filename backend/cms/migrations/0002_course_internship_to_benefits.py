from django.db import migrations


def internship_to_benefits(apps, schema_editor):
    """Replace the old single-text `internship` field on saved courses with a
    `benefits` list so the course detail page shows "Course Benefits"."""
    ContentItem = apps.get_model("cms", "ContentItem")
    for item in ContentItem.objects.filter(list_key="courses"):
        payload = dict(item.payload or {})
        if "internship" not in payload:
            continue
        note = str(payload.pop("internship") or "").strip()
        existing = payload.get("benefits")
        if not isinstance(existing, list) or not existing:
            skip = {"", "not applicable.", "not applicable"}
            payload["benefits"] = (
                [note]
                if note and note.lower() not in skip and "to be confirmed" not in note.lower()
                else []
            )
        item.payload = payload
        item.save(update_fields=["payload"])


def benefits_to_internship(apps, schema_editor):
    ContentItem = apps.get_model("cms", "ContentItem")
    for item in ContentItem.objects.filter(list_key="courses"):
        payload = dict(item.payload or {})
        if "benefits" in payload:
            benefits = payload.pop("benefits") or []
            payload["internship"] = " ".join(benefits) if isinstance(benefits, list) else str(benefits)
            item.payload = payload
            item.save(update_fields=["payload"])


class Migration(migrations.Migration):

    dependencies = [
        ("cms", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(internship_to_benefits, benefits_to_internship),
    ]
