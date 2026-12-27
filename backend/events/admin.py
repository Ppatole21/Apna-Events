
from django.contrib import admin
from .models import Event, EventCategory, Booking


# Event Category Management
@admin.register(EventCategory)
class EventCategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'description')
    search_fields = ('name',)
    ordering = ('name',)
    list_per_page = 10


# Event Management
@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'title',
        'category',
        'date',
        'time',
        'venue',
        'price',
        'capacity',
        'available_tickets',
        'is_active',
    )

    list_filter = ('category', 'date', 'is_active')
    search_fields = ('title', 'venue')
    list_editable = ('is_active',)
    ordering = ('date', 'time')
    list_per_page = 10


# Booking Management
@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        'booking_id',
        'user',
        'event',
        'quantity',
        'total_price',
        'status',
        'booked_at',
    )

    list_filter = ('status', 'booked_at')
    search_fields = ('booking_id', 'user__username')
    ordering = ('-booked_at',)
    date_hierarchy = 'booked_at'
    list_per_page = 10
