from collections import defaultdict
import re

from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.db import transaction
from django.http import JsonResponse
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.authentication import JWTAuthentication

from .models import ContentItem, LeadSubmission, MediaSlot, SiteText
from .permissions import PublicReadAdminWrite
from .serializers import (
    ContentItemSerializer,
    LeadSubmissionSerializer,
    MediaSlotSerializer,
    PublicLeadCreateSerializer,
    SiteTextSerializer,
)


def is_staff_request(request):
    return bool(request.user and request.user.is_staff)


def normalize_whatsapp_digits(value):
    digits = re.sub(r"\D+", "", str(value or ""))
    if digits.startswith("00"):
        digits = digits[2:]
    if len(digits) == 11 and digits.startswith("0") and digits[1] in "6789":
        digits = f"91{digits[1:]}"
    elif len(digits) == 10 and digits[0] in "6789":
        digits = f"91{digits}"
    return digits or str(value or "").strip()


def build_public_cms_payload(request, include_hidden=False):
    texts = {row.key: row.value for row in SiteText.objects.all() if row.value.strip() != ""}

    slots = {}
    for slot in MediaSlot.objects.all():
        target = slot.video or slot.image
        media_url = (
            request.build_absolute_uri(target.url)
            if target
            else (slot.media_url or "")
        )
        slots[slot.key] = {
            "media": media_url,
            "resolved_url": media_url,
            "title": slot.title,
            "eyebrow": slot.eyebrow,
            "body": slot.body,
        }

    lists = defaultdict(list)
    qs = ContentItem.objects.all()
    if not include_hidden:
        qs = qs.filter(is_published=True)
    for item in qs:
        lists[item.list_key].append(item.to_frontend_dict(request))

    return {
        "texts": texts,
        "slots": slots,
        "lists": dict(lists),
    }


class OptionalJWTAuthentication(JWTAuthentication):
    """Authenticate valid Bearer tokens on public endpoints without rejecting stale/expired ones."""

    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except AuthenticationFailed:
            return None


class PublicCmsBundleView(APIView):
    """Single read endpoint returning all live texts, media slots, and lists."""

    authentication_classes = [OptionalJWTAuthentication]
    permission_classes = [AllowAny]

    def get(self, request):
        include_hidden = is_staff_request(request)
        return Response(build_public_cms_payload(request, include_hidden=include_hidden))


class SiteTextViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SiteText.objects.all()
    serializer_class = SiteTextSerializer
    permission_classes = [PublicReadAdminWrite]

    @action(detail=False, methods=["post"], url_path="bulk")
    def bulk(self, request):
        if not is_staff_request(request):
            return Response({"detail": "Staff access required."}, status=403)
        values = request.data.get("values")
        if not isinstance(values, dict):
            return Response({"detail": "Send a 'values' object."}, status=400)
        saved = removed = 0
        for key, value in values.items():
            clean_key = str(key)[:190]
            if value is None or str(value).strip() == "":
                removed += SiteText.objects.filter(key=clean_key).delete()[0]
            else:
                stored_val = (
                    normalize_whatsapp_digits(value)
                    if clean_key == "site.contact.whatsapp"
                    else str(value)
                )
                SiteText.objects.update_or_create(
                    key=clean_key, defaults={"value": stored_val}
                )
                saved += 1
        return Response({"saved": saved, "removed": removed})


class MediaSlotViewSet(viewsets.ModelViewSet):
    queryset = MediaSlot.objects.all()
    serializer_class = MediaSlotSerializer
    permission_classes = [PublicReadAdminWrite]
    lookup_field = "key"

    def create(self, request, *args, **kwargs):
        key = str(request.data.get("key") or "").strip()
        if not key:
            return Response({"detail": "'key' is required."}, status=400)
        obj = MediaSlot.objects.filter(key=key).first()
        if obj:
            data = request.data.copy()
            if data.get("clear_media") in ("1", "true", True):
                obj.image = None
                obj.video = None
                data["media_url"] = ""
            serializer = self.get_serializer(obj, data=data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)
        return super().create(request, *args, **kwargs)


class ContentItemViewSet(viewsets.ModelViewSet):
    permission_classes = [PublicReadAdminWrite]
    serializer_class = ContentItemSerializer

    def get_queryset(self):
        qs = ContentItem.objects.all()
        list_key = self.request.query_params.get("list_key")
        if list_key:
            qs = qs.filter(list_key=list_key)
        if not is_staff_request(self.request):
            qs = qs.filter(is_published=True)
        return qs

    def perform_update(self, serializer):
        instance = serializer.instance
        if self.request.data.get("clear_image") in ("1", "true", True):
            instance.image = None
        if self.request.data.get("clear_video") in ("1", "true", True):
            instance.video = None
        serializer.save()

    @action(detail=False, methods=["post"], url_path="sync-list")
    def sync_list(self, request):
        """Seed or overwrite an entire list_key cleanly before individual item edits."""
        if not is_staff_request(request):
            return Response({"detail": "Staff access required."}, status=403)
        list_key = str(request.data.get("list_key") or "").strip()
        items = request.data.get("items")
        if not list_key or not isinstance(items, list):
            return Response({"detail": "Provide 'list_key' and 'items'."}, status=400)

        with transaction.atomic():
            created = []
            for idx, raw in enumerate(items):
                if not isinstance(raw, dict):
                    continue
                item_id = str(raw.get("id") or f"{list_key}-{idx + 1}")
                order = int(raw.get("order", idx) or 0)
                is_published = raw.get("is_published", True) is not False
                img_field = "poster" if "poster" in raw else ("image" if "image" in raw else "img")
                payload = {
                    k: v
                    for k, v in raw.items()
                    if k not in ("db_id", "is_published", "order")
                }
                obj, _ = ContentItem.objects.update_or_create(
                    list_key=list_key,
                    item_id=item_id,
                    defaults={
                        "image_field_name": img_field,
                        "payload": payload,
                        "order": order,
                        "is_published": is_published,
                    },
                )
                created.append(obj.to_frontend_dict(request))
        return Response({"items": created})

    @action(detail=False, methods=["delete"], url_path="reset-list")
    def reset_list(self, request):
        if not is_staff_request(request):
            return Response({"detail": "Staff access required."}, status=403)
        list_key = str(request.query_params.get("list_key") or request.data.get("list_key") or "").strip()
        if not list_key:
            return Response({"detail": "'list_key' is required."}, status=400)
        deleted, _ = ContentItem.objects.filter(list_key=list_key).delete()
        return Response({"deleted": deleted})


class ResetAllCmsView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        with transaction.atomic():
            SiteText.objects.all().delete()
            MediaSlot.objects.all().delete()
            ContentItem.objects.all().delete()
        return Response({"ok": True})


class ImportCmsBundleView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        bundle = request.data if isinstance(request.data, dict) else {}
        with transaction.atomic():
            texts = bundle.get("texts") or {}
            if isinstance(texts, dict):
                for key, value in texts.items():
                    if value is not None and str(value).strip() != "":
                        stored_val = (
                            normalize_whatsapp_digits(value)
                            if str(key)[:190] == "site.contact.whatsapp"
                            else str(value)
                        )
                        SiteText.objects.update_or_create(
                            key=str(key)[:190], defaults={"value": stored_val}
                        )

            slots = bundle.get("slots") or {}
            if isinstance(slots, dict):
                for key, entry in slots.items():
                    if isinstance(entry, dict):
                        media_val = str(entry.get("media") or "")
                        MediaSlot.objects.update_or_create(
                            key=str(key)[:100],
                            defaults={
                                "title": str(entry.get("title") or "")[:220],
                                "eyebrow": str(entry.get("eyebrow") or "")[:220],
                                "body": str(entry.get("body") or ""),
                                "media_url": "" if media_val.startswith("idb:") else media_val[:500],
                            },
                        )

            lists = bundle.get("lists") or {}
            if isinstance(lists, dict):
                for list_key, items in lists.items():
                    if isinstance(items, list):
                        ContentItem.objects.filter(list_key=list_key).delete()
                        for idx, raw in enumerate(items):
                            if not isinstance(raw, dict):
                                continue
                            img_field = "poster" if "poster" in raw else ("image" if "image" in raw else "img")
                            payload = {
                                k: v
                                for k, v in raw.items()
                                if k not in ("db_id", "is_published", "order")
                            }
                            ContentItem.objects.create(
                                list_key=str(list_key)[:50],
                                item_id=str(raw.get("id") or f"{list_key}-{idx + 1}")[:100],
                                image_field_name=img_field,
                                payload=payload,
                                order=int(raw.get("order", idx) or 0),
                                is_published=raw.get("is_published", True) is not False,
                            )

        return Response(build_public_cms_payload(request, include_hidden=True))


class PublicLeadCreateView(APIView):
    """Handles POST /api/public/demo-bookings/ and /api/public/enquiries/."""

    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "enquiry"
    fixed_kind = "enquiry"

    def post(self, request):
        if str(request.data.get("website", "")).strip():
            return Response({"ok": True}, status=status.HTTP_201_CREATED)

        data = request.data.copy() if hasattr(request.data, "copy") else dict(request.data)
        data["kind"] = self.fixed_kind
        serializer = PublicLeadCreateSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        clean = {k: v for k, v in serializer.validated_data.items() if k != "website"}
        lead = LeadSubmission.objects.create(**clean)
        notify_new_lead(lead)
        return Response({"ok": True, "id": lead.pk}, status=status.HTTP_201_CREATED)


class LeadSubmissionViewSet(viewsets.ModelViewSet):
    queryset = LeadSubmission.objects.all()
    serializer_class = LeadSubmissionSerializer
    permission_classes = [IsAdminUser]


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        new_pass = str(request.data.get("new_password") or "")
        try:
            validate_password(new_pass, user=request.user)
        except DjangoValidationError as exc:
            return Response(
                {"detail": " ".join(exc.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        request.user.set_password(new_pass)
        request.user.save(update_fields=["password"])
        return Response({"ok": True})


def notify_new_lead(lead):
    recipients = settings.ENQUIRY_NOTIFY_EMAILS
    if not recipients:
        return
    lines = [
        f"Type: {lead.get_kind_display()}",
        f"Name: {lead.full_name or '-'}",
        f"Phone: {lead.mobile or '-'}",
        f"Email: {lead.email or '-'}",
        f"Course: {lead.course or '-'}",
        f"Preferred contact: {lead.preferred_contact_method or '-'}",
        f"Preferred demo date: {lead.preferred_demo_date or '-'}",
        f"Source page: {lead.source_page or '-'}",
        "",
        lead.message or "(no message)",
    ]
    send_mail(
        subject=f"New {lead.get_kind_display()} — {lead.full_name or lead.mobile}",
        message="\n".join(lines),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=recipients,
        fail_silently=True,
    )


def health_check(request):
    return JsonResponse({"status": "ok"})
