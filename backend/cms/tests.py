from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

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
