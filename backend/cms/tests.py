import io
import json
import shutil
import tempfile

from datetime import timedelta

from PIL import Image
from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import ContentItem, LeadSubmission, SiteText


class ZeakusCmsApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.staff = User.objects.create_user(
            username="admin_staff", password="StrongPass!123", is_staff=True
        )
        self.visitor = User.objects.create_user(
            username="normal_user", password="NormalPass!123", is_staff=False
        )

    def test_public_cms_empty_by_default(self):
        res = self.client.get("/api/public/cms/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {"texts": {}, "slots": {}, "lists": {}})

    def test_public_lead_creation_and_permissions(self):
        # Visitor cannot list leads
        self.assertEqual(self.client.get("/api/cms/leads/").status_code, 401)

        # Public enquiry succeeds
        res = self.client.post(
            "/api/public/demo-bookings/",
            {
                "full_name": "Test Student",
                "mobile": "+91 98765 43210",
                "email": "student@example.com",
                "course": "Human Resource Management (HRM)",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(LeadSubmission.objects.count(), 1)
        self.assertEqual(LeadSubmission.objects.first().kind, "demo")

    def test_staff_bulk_text_update_and_clear(self):
        self.client.force_authenticate(user=self.visitor)
        r_forbidden = self.client.post(
            "/api/cms/site-texts/bulk/",
            {"values": {"home.hero.title1": "Blocked"}},
            format="json",
        )
        self.assertEqual(r_forbidden.status_code, 403)

        self.client.force_authenticate(user=self.staff)
        r_ok = self.client.post(
            "/api/cms/site-texts/bulk/",
            {"values": {"home.hero.title1": "Updated Headline"}},
            format="json",
        )
        self.assertEqual(r_ok.status_code, 200)
        self.assertEqual(SiteText.objects.get(key="home.hero.title1").value, "Updated Headline")

        # Reset by passing null
        r_reset = self.client.post(
            "/api/cms/site-texts/bulk/",
            {"values": {"home.hero.title1": None}},
            format="json",
        )
        self.assertEqual(r_reset.status_code, 200)
        self.assertFalse(SiteText.objects.filter(key="home.hero.title1").exists())

    def test_sync_and_publish_toggle(self):
        self.client.force_authenticate(user=self.staff)
        res = self.client.post(
            "/api/cms/items/sync-list/",
            {
                "list_key": "mentors",
                "items": [
                    {"id": "m1", "name": "Mentor A", "is_published": True, "order": 0},
                    {"id": "m2", "name": "Mentor B", "is_published": False, "order": 1},
                ],
            },
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(ContentItem.objects.filter(list_key="mentors").count(), 2)

        # Anonymous public visitor sees only published items
        anon = APIClient()
        pub = anon.get("/api/public/cms/").json()
        self.assertEqual(len(pub["lists"]["mentors"]), 1)
        self.assertEqual(pub["lists"]["mentors"][0]["name"], "Mentor A")

    def test_change_password_enforces_django_validation(self):
        self.client.force_authenticate(user=self.staff)
        weak = self.client.post(
            "/api/auth/change-password/",
            {"new_password": "password"},
            format="json",
        )
        self.assertEqual(weak.status_code, 400)

        strong = self.client.post(
            "/api/auth/change-password/",
            {"new_password": "Zeakus!NewPass2026"},
            format="json",
        )
        self.assertEqual(strong.status_code, 200)

    def test_multipart_content_item_create_patch_and_clear_image(self):
        tmp_media = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp_media, True)

        buf = io.BytesIO()
        Image.new("RGB", (2, 2), (120, 40, 180)).save(buf, format="PNG")
        tiny_png = buf.getvalue()

        with override_settings(MEDIA_ROOT=tmp_media):
            self.client.force_authenticate(user=self.staff)

            # Invalid JSON payload returns 400
            bad_res = self.client.post(
                "/api/cms/items/",
                {
                    "list_key": "courses",
                    "item_id": "course-bad",
                    "payload": "{not valid json",
                },
                format="multipart",
            )
            self.assertEqual(bad_res.status_code, 400)
            self.assertIn("payload", bad_res.json())

            # Valid multipart POST with image + JSON-encoded payload
            img = SimpleUploadedFile("course.png", tiny_png, content_type="image/png")
            create_res = self.client.post(
                "/api/cms/items/",
                {
                    "list_key": "courses",
                    "item_id": "course-1",
                    "image_field_name": "cardImage",
                    "order": "0",
                    "is_published": "true",
                    "payload": json.dumps(
                        {
                            "title": "Human Resource Management",
                            "slug": "hr-management",
                            "cat": "HR",
                            "objectives": ["Recruitment", "Payroll"],
                        }
                    ),
                    "image": img,
                },
                format="multipart",
            )
            self.assertEqual(create_res.status_code, 201, create_res.content)
            item_id = create_res.json()["id"]
            self.assertEqual(
                create_res.json()["frontend_item"]["title"],
                "Human Resource Management",
            )
            self.assertIn("/media/", create_res.json()["frontend_item"]["cardImage"])

            # Multipart PATCH (course edit without re-uploading file)
            patch_res = self.client.patch(
                f"/api/cms/items/{item_id}/",
                {
                    "list_key": "courses",
                    "item_id": "course-1",
                    "image_field_name": "cardImage",
                    "order": "1",
                    "is_published": "true",
                    "payload": json.dumps(
                        {
                            "title": "HR Management (Updated)",
                            "slug": "hr-management",
                            "cat": "HR",
                            "objectives": ["Recruitment", "HR Analytics"],
                        }
                    ),
                },
                format="multipart",
            )
            self.assertEqual(patch_res.status_code, 200, patch_res.content)
            self.assertEqual(
                patch_res.json()["frontend_item"]["title"],
                "HR Management (Updated)",
            )

            # Clear image via clear_image flag
            clear_res = self.client.patch(
                f"/api/cms/items/{item_id}/",
                {
                    "list_key": "courses",
                    "item_id": "course-1",
                    "image_field_name": "cardImage",
                    "order": "1",
                    "is_published": "true",
                    "clear_image": "1",
                    "payload": json.dumps({"title": "HR Management (Updated)", "cardImage": ""}),
                },
                format="multipart",
            )
            self.assertEqual(clear_res.status_code, 200, clear_res.content)
            obj = ContentItem.objects.get(pk=item_id)
            self.assertFalse(bool(obj.image))

    def test_jwt_token_obtain_refresh_and_expired_refresh(self):
        # Verify SimpleJWT lifetimes match 45 min access + 14 day refresh
        self.assertEqual(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"], timedelta(minutes=45))
        self.assertEqual(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"], timedelta(days=14))
        self.assertFalse(settings.SIMPLE_JWT.get("ROTATE_REFRESH_TOKENS", False))

        # Obtain JWT pair
        login_res = self.client.post(
            "/api/auth/token/",
            {"username": "admin_staff", "password": "StrongPass!123"},
            format="json",
        )
        self.assertEqual(login_res.status_code, 200)
        access = login_res.json()["access"]
        refresh = login_res.json()["refresh"]

        # Authenticated request works
        me_res = self.client.get(
            "/api/auth/me/",
            HTTP_AUTHORIZATION=f"Bearer {access}",
        )
        self.assertEqual(me_res.status_code, 200)
        self.assertTrue(me_res.json()["is_staff"])

        # Refresh endpoint issues a new access token cleanly
        refresh_res = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": refresh},
            format="json",
        )
        self.assertEqual(refresh_res.status_code, 200)
        new_access = refresh_res.json()["access"]
        me_res2 = self.client.get(
            "/api/auth/me/",
            HTTP_AUTHORIZATION=f"Bearer {new_access}",
        )
        self.assertEqual(me_res2.status_code, 200)

        # Concurrent/repeated refresh with non-rotating refresh token remains valid
        refresh_res2 = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": refresh},
            format="json",
        )
        self.assertEqual(refresh_res2.status_code, 200)

        # Expired refresh token is rejected with 401
        expired = RefreshToken.for_user(self.staff)
        expired.set_exp(lifetime=-timedelta(minutes=5))
        bad_refresh = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": str(expired)},
            format="json",
        )
        self.assertEqual(bad_refresh.status_code, 401)

        # Invalid access token returns 401
        bad_me = self.client.get(
            "/api/auth/me/",
            HTTP_AUTHORIZATION="Bearer invalid.token.value",
        )
        self.assertEqual(bad_me.status_code, 401)

    def test_site_whatsapp_digits_are_normalized_on_save(self):
        self.client.force_authenticate(user=self.staff)
        res = self.client.post(
            "/api/cms/site-texts/bulk/",
            {
                "values": {
                    "site.contact.whatsapp": "+91 81291 08777",
                    "site.contact.phone1": "+91 81291 08777",
                }
            },
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        bundle = self.client.get("/api/public/cms/").json()
        self.assertEqual(bundle["texts"]["site.contact.whatsapp"], "918129108777")
        self.assertEqual(bundle["texts"]["site.contact.phone1"], "+91 81291 08777")

    def test_public_cms_works_without_authorization_header(self):
        SiteText.objects.create(key="home.hero.title1", value="Live Title")
        ContentItem.objects.create(
            list_key="courses",
            item_id="pub-1",
            payload={"title": "Published Course"},
            order=0,
            is_published=True,
        )
        ContentItem.objects.create(
            list_key="courses",
            item_id="hid-1",
            payload={"title": "Hidden Draft Course"},
            order=1,
            is_published=False,
        )

        res = self.client.get("/api/public/cms/")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["texts"]["home.hero.title1"], "Live Title")
        course_ids = [c["id"] for c in data["lists"].get("courses", [])]
        self.assertEqual(course_ids, ["pub-1"])

    def test_public_cms_works_with_stale_or_expired_bearer_token(self):
        SiteText.objects.create(key="home.hero.title1", value="Client Edited Hero")
        ContentItem.objects.create(
            list_key="courses",
            item_id="pub-2",
            payload={"title": "Published Program"},
            order=0,
            is_published=True,
        )
        ContentItem.objects.create(
            list_key="courses",
            item_id="hid-2",
            payload={"title": "Hidden Draft Program"},
            order=1,
            is_published=False,
        )

        # 1. Expired access JWT in Authorization header must NOT 401 public CMS or leak hidden drafts
        expired = RefreshToken.for_user(self.staff)
        expired_access = expired.access_token
        expired_access.set_exp(lifetime=-timedelta(minutes=10))
        self.assertEqual(
            self.client.get(
                "/api/auth/me/",
                HTTP_AUTHORIZATION=f"Bearer {str(expired_access)}",
            ).status_code,
            401,
        )
        res_expired = self.client.get(
            "/api/public/cms/",
            HTTP_AUTHORIZATION=f"Bearer {str(expired_access)}",
        )
        self.assertEqual(res_expired.status_code, 200)
        expired_json = res_expired.json()
        self.assertEqual(expired_json["texts"]["home.hero.title1"], "Client Edited Hero")
        self.assertEqual(
            [c["id"] for c in expired_json["lists"].get("courses", [])],
            ["pub-2"],
        )

        # 2. Malformed/stale JWT string must ALSO return 200 without hidden items
        res_invalid = self.client.get(
            "/api/public/cms/",
            HTTP_AUTHORIZATION="Bearer completely.invalid.stale.jwt",
        )
        self.assertEqual(res_invalid.status_code, 200)
        self.assertEqual(
            res_invalid.json()["texts"]["home.hero.title1"], "Client Edited Hero"
        )

        # 3. Valid staff token STILL receives hidden drafts for /admin editing
        token_res = self.client.post(
            "/api/auth/token/",
            {"username": "admin_staff", "password": "StrongPass!123"},
            format="json",
        )
        valid_access = token_res.json()["access"]
        res_staff = self.client.get(
            "/api/public/cms/",
            HTTP_AUTHORIZATION=f"Bearer {valid_access}",
        )
        self.assertEqual(res_staff.status_code, 200)
        self.assertEqual(
            [c["id"] for c in res_staff.json()["lists"].get("courses", [])],
            ["pub-2", "hid-2"],
        )

    def test_admin_endpoints_still_require_valid_authentication(self):
        stale = "Bearer expired.or.invalid.token"

        # Protected admin endpoints must strictly reject missing or stale tokens
        for method, url in [
            ("get", "/api/auth/me/"),
            ("get", "/api/cms/leads/"),
            ("post", "/api/cms/site-texts/bulk/"),
            ("post", "/api/cms/slots/"),
            ("post", "/api/cms/items/"),
            ("post", "/api/cms/reset-all/"),
        ]:
            no_auth = getattr(self.client, method)(url, {}, format="json")
            self.assertEqual(no_auth.status_code, 401, f"{method.upper()} {url} without auth")

            stale_auth = getattr(self.client, method)(
                url, {}, format="json", HTTP_AUTHORIZATION=stale
            )
            self.assertEqual(stale_auth.status_code, 401, f"{method.upper()} {url} with stale auth")

        # Non-staff authenticated user remains forbidden (403) on staff write endpoints
        self.client.force_authenticate(user=self.visitor)
        self.assertEqual(
            self.client.post(
                "/api/cms/site-texts/bulk/",
                {"values": {"home.hero.title1": "Hijack"}},
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(self.client.get("/api/cms/leads/").status_code, 403)
        self.assertEqual(self.client.post("/api/cms/reset-all/").status_code, 403)
