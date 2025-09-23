# citas/urls.py
from django.urls import path
from .views import ListCalendarsView, ListAppointmentsView, CreateAppointmentView

urlpatterns = [
    # 📌 Listar calendarios de un locationId
    # GET http://127.0.0.1:8000/api/calendars/?locationId=XYZ
    path("calendars/", ListCalendarsView.as_view(), name="list_calendars"),

    # 📌 Listar citas de un calendario # NO SE PUEDE (PESA DEMASIADO VER TODAS LAS CITAS)
    # GET http://127.0.0.1:8000/api/appointments/?calendarId=XYZs
    path("appointments/", ListAppointmentsView.as_view(), name="list_appointments"),

    # 📌 Crear cita
    # POST http://127.0.0.1:8000/api/appointments/create/
    path("appointments/create/", CreateAppointmentView.as_view(), name="create_appointment"),
]
