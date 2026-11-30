from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    ContentItemViewSet,
    ImportCmsBundleView,
    LeadSubmissionViewSet,
    MediaSlotViewSet,
    PublicCmsBundleView,
    PublicLeadCreateView,
    ResetAllCmsView,
    SiteTextViewSet,
)

router = DefaultRouter()
router.register("cms/site-texts", SiteTextViewSet, basename="cms-site-text")
router.register("cms/slots", MediaSlotViewSet, basename="cms-slot")
router.register("cms/items", ContentItemViewSet, basename="cms-item")
router.register("cms/leads", LeadSubmissionViewSet, basename="cms-lead")

urlpatterns = [
    path("public/cms/", PublicCmsBundleView.as_view(), name="public-cms"),
    path(
        "public/demo-bookings/",
        PublicLeadCreateView.as_view(fixed_kind="demo"),
        name="public-demo-booking",
    ),
    path(
        "public/enquiries/",
        PublicLeadCreateView.as_view(fixed_kind="enquiry"),
        name="public-enquiry",
    ),
    path("cms/reset-all/", ResetAllCmsView.as_view(), name="cms-reset-all"),
    path("cms/import/", ImportCmsBundleView.as_view(), name="cms-import"),
] + router.urls
