from django.contrib import admin

from .models import ContentItem, LeadSubmission, MediaSlot, SiteText


@admin.register(SiteText)
class SiteTextAdmin(admin.ModelAdmin):
    list_display = ["key", "value", "updated_at"]
    search_fields = ["key", "value"]


@admin.register(MediaSlot)
class MediaSlotAdmin(admin.ModelAdmin):
    list_display = ["key", "title", "eyebrow", "updated_at"]
    search_fields = ["key", "title", "eyebrow"]


@admin.register(ContentItem)
class ContentItemAdmin(admin.ModelAdmin):
    list_display = ["list_key", "item_id", "order", "is_published", "updated_at"]
    list_filter = ["list_key", "is_published"]
    search_fields = ["list_key", "item_id", "payload"]
    ordering = ["list_key", "order", "id"]


@admin.register(LeadSubmission)
class LeadSubmissionAdmin(admin.ModelAdmin):
    list_display = [
        "kind",
        "full_name",
        "mobile",
        "email",
        "course",
        "is_reviewed",
        "created_at",
    ]
    list_filter = ["kind", "is_reviewed", "created_at"]
    search_fields = ["full_name", "mobile", "email", "course", "message"]
