
from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
import uuid


# =====================================
# EVENT CATEGORY MODEL
# =====================================

class EventCategory(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )

    description = models.TextField(
        blank=True
    )

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']


# =====================================
# EVENT MODEL
# =====================================

class Event(models.Model):

    category = models.ForeignKey(
        EventCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='events'
    )

    title = models.CharField(
        max_length=200
    )

    description = models.TextField()

    date = models.DateField()

    time = models.TimeField()

    venue = models.CharField(
        max_length=255
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[
            MinValueValidator(0)
        ]
    )

    capacity = models.PositiveIntegerField(
        validators=[
            MinValueValidator(1)
        ]
    )

    available_tickets = models.PositiveIntegerField(
        validators=[
            MinValueValidator(0)
        ]
    )

    is_active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.available_tickets > self.capacity:
            raise ValidationError({
                'available_tickets':
                'Available tickets cannot exceed total capacity.'
            })

    def __str__(self):
        return self.title

    class Meta:
        ordering = ['date', 'time']


# =====================================
# BOOKING MODEL
# =====================================

class Booking(models.Model):

    STATUS_CHOICES = [
        ('CONFIRMED', 'Confirmed'),
        ('CANCELLED', 'Cancelled'),
    ]

    booking_id = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='bookings'
    )

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='bookings'
    )

    quantity = models.PositiveIntegerField(
        validators=[
            MinValueValidator(1)
        ]
    )

    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[
            MinValueValidator(0)
        ]
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='CONFIRMED'
    )

    booked_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return str(self.booking_id)


# =====================================
# WEBSITE VISITOR MODEL
# =====================================

class Visitor(models.Model):

    session_key = models.CharField(
        max_length=40,
        db_index=True
    )

    page_visited = models.CharField(
        max_length=255
    )

    visited_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.page_visited} - {self.visited_at}"

    class Meta:
        ordering = ['-visited_at']
