from django.contrib import admin
from .models import Cita

@admin.register(Cita)
class CitaAdmin(admin.ModelAdmin):
    # Usar los nombres correctos de los campos en camelCase
    list_display = ("calendarId", "locationId", "contactId", "startTime", "endTime")
    list_filter = ("calendarId", "locationId")
    search_fields = ("contactId",)
