import json

from rest_framework import serializers

from .models import ContentItem, LeadSubmission, MediaSlot, SiteText


class SiteTextSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteText
        fields = ["id", "key", "value", "updated_at"]


class MediaSlotSerializer(serializers.ModelSerializer):
    resolved_media = serializers.SerializerMethodField()

    class Meta:
        model = MediaSlot
        fields = [
            "id",
            "key",
            "title",
            "eyebrow",
            "body",
            "media_url",
            "image",
            "video",
            "resolved_media",
            "updated_at",
        ]

    def get_resolved_media(self, obj):
        request = self.context.get("request")
        target = obj.video or obj.image
        if target:
            return request.build_absolute_uri(target.url) if request else target.url
        return obj.media_url or ""


class ContentItemSerializer(serializers.ModelSerializer):
    frontend_item = serializers.SerializerMethodField()

    class Meta:
        model = ContentItem
        fields = [
            "id",
            "list_key",
            "item_id",
            "image_field_name",
            "payload",
            "image",
            "video",
            "order",
            "is_published",
            "frontend_item",
            "updated_at",
        ]

    def to_internal_value(self, data):
        if hasattr(data, "dict"):
            # Convert QueryDict (multipart/form-data) to a plain dict so DRF
            # JSONField parses the decoded payload dict instead of coercing it
            # back through HTML input handling.
            mutable = data.dict()
        elif hasattr(data, "copy"):
            mutable = dict(data.copy())
        else:
            mutable = dict(data)

        raw_payload = mutable.get("payload")
        if isinstance(raw_payload, str):
            raw_str = raw_payload.strip()
            if raw_str == "":
                mutable["payload"] = {}
            else:
                try:
                    parsed = json.loads(raw_str)
                except json.JSONDecodeError:
                    raise serializers.ValidationError(
                        {"payload": "Value must be valid JSON."}
                    )
                if not isinstance(parsed, dict):
                    raise serializers.ValidationError(
                        {"payload": "Payload must be a JSON object."}
                    )
                mutable["payload"] = parsed
        return super().to_internal_value(mutable)

    def get_frontend_item(self, obj):
        return obj.to_frontend_dict(self.context.get("request"))


class LeadSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadSubmission
        fields = [
            "id",
            "kind",
            "full_name",
            "email",
            "mobile",
            "course",
            "preferred_contact_method",
            "preferred_demo_date",
            "message",
            "source_page",
            "is_reviewed",
            "created_at",
        ]


class PublicLeadCreateSerializer(serializers.ModelSerializer):
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = LeadSubmission
        fields = [
            "kind",
            "full_name",
            "email",
            "mobile",
            "course",
            "preferred_contact_method",
            "preferred_demo_date",
            "message",
            "source_page",
            "website",
        ]

    def validate(self, attrs):
        mobile = str(attrs.get("mobile") or "").strip()
        email = str(attrs.get("email") or "").strip()
        if not mobile and not email:
            raise serializers.ValidationError(
                {"mobile": "Please provide a mobile number or email address."}
            )
        return attrs
