from django.db import models

from .imaging import fit_field_file, optimize_field_file
from .validators import validate_image_size, validate_video_file


class SiteText(models.Model):
    """Overridden website text / contact setting keyed by manifest ID."""

    key = models.CharField(max_length=190, unique=True)
    value = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["key"]
        verbose_name = "Site text"
        verbose_name_plural = "Site texts"

    def __str__(self):
        return self.key


class MediaSlot(models.Model):
    """Customisable image / video / caption slot for any page."""

    key = models.CharField(max_length=100, unique=True)
    title = models.CharField(max_length=220, blank=True)
    eyebrow = models.CharField(max_length=220, blank=True)
    body = models.TextField(blank=True)
    media_url = models.CharField(max_length=500, blank=True)
    image = models.ImageField(
        upload_to="slots/images/",
        blank=True,
        null=True,
        validators=[validate_image_size],
    )
    video = models.FileField(
        upload_to="slots/videos/",
        blank=True,
        null=True,
        validators=[validate_video_file],
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["key"]
        verbose_name = "Media slot"
        verbose_name_plural = "Media slots"

    def save(self, *args, **kwargs):
        if self.image and not self.image._committed:
            optimize_field_file(self.image)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.key


class ContentItem(models.Model):
    """Ordered CMS item belonging to a website section list (courses, mentors, etc.)."""

    list_key = models.SlugField(max_length=50, db_index=True)
    item_id = models.CharField(max_length=100, blank=True)
    image_field_name = models.CharField(max_length=30, default="img")
    payload = models.JSONField(default=dict, blank=True)
    image = models.ImageField(
        upload_to="items/images/",
        blank=True,
        null=True,
        validators=[validate_image_size],
    )
    video = models.FileField(
        upload_to="items/videos/",
        blank=True,
        null=True,
        validators=[validate_video_file],
    )
    order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["list_key", "order", "id"]
        verbose_name = "Content item"
        verbose_name_plural = "Content items"

    def save(self, *args, **kwargs):
        # Placed Achievers photos are always stored in the card's landscape
        # head-and-shoulders shape (only when a new file was just uploaded).
        # Every other image is resized (max 1600px) and converted to WebP.
        if self.image and not self.image._committed:
            if self.list_key == "alumni":
                fit_field_file(self.image)
            else:
                optimize_field_file(self.image)
        super().save(*args, **kwargs)

    def __str__(self):
        label = (self.payload or {}).get("title") or (self.payload or {}).get("name") or self.item_id
        return f"{self.list_key}: {label or self.pk}"

    def to_frontend_dict(self, request=None):
        data = dict(self.payload or {})
        data["id"] = self.item_id or f"{self.list_key}-{self.pk}"
        data["db_id"] = self.pk
        data["order"] = self.order
        data["is_published"] = self.is_published

        def build_url(field):
            if not field:
                return None
            return request.build_absolute_uri(field.url) if request else field.url

        if self.image:
            url = build_url(self.image)
            target_field = self.image_field_name or "img"
            data[target_field] = url
        if self.video:
            data["src"] = build_url(self.video)
        return data


class LeadSubmission(models.Model):
    """Public Book a Demo, Enquire Now, Admissions Popup & Contact form leads."""

    KIND_CHOICES = [
        ("demo", "Book a Demo"),
        ("enquiry", "Enquiry"),
    ]

    kind = models.CharField(max_length=20, choices=KIND_CHOICES, default="enquiry")
    full_name = models.CharField(max_length=160, blank=True)
    email = models.EmailField(blank=True)
    mobile = models.CharField(max_length=40, blank=True)
    course = models.CharField(max_length=200, blank=True)
    preferred_contact_method = models.CharField(max_length=40, blank=True)
    preferred_demo_date = models.CharField(max_length=40, blank=True, null=True)
    message = models.TextField(blank=True)
    source_page = models.CharField(max_length=200, blank=True)
    is_reviewed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Lead / Enquiry"
        verbose_name_plural = "Leads & Enquiries"

    def __str__(self):
        return f"{self.get_kind_display()} — {self.full_name or self.mobile}"
