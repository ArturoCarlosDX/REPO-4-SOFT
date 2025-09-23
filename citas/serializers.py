from rest_framework import serializers
from .models import Cita

# Serializer para el modelo Cita
from rest_framework import serializers
from .models import Cita

class CitaSerializer(serializers.ModelSerializer):
    calendarId = serializers.CharField(max_length=100)
    locationId = serializers.CharField(max_length=100)
    contactId = serializers.CharField(max_length=100)
    startTime = serializers.DateTimeField(format="%Y-%m-%d %H:%M:%S")
    endTime = serializers.DateTimeField(format="%Y-%m-%d %H:%M:%S", required=False)
    createdAt = serializers.DateTimeField(read_only=True)  # Solo lectura, no se espera en el POST

    
    class Meta:
        model = Cita
        fields = ['calendarId', 'locationId', 'contactId', 'startTime', 'endTime', 'title', 'description', 'createdAt']

        # Aquí puedes dejar todos los campos o especificar solo los que quieras usar
        # Ejemplo: fields = ['calendar_id', 'contact_id', 'title', 'startTime', 'endTime', 'status']

# citas/serializers.py
from rest_framework import serializers

class AppointmentSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    date = serializers.DateTimeField()
    time = serializers.CharField(max_length=10)
    client_name = serializers.CharField(max_length=255)
    # Agrega otros campos según sea necesario


# Serializer para los calendarios (no está ligado a un modelo Django, por eso usamos Serializer)
class CalendarSerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    # Mapeamos el valor de isActive de la API externa al campo status del serializer
    status = serializers.BooleanField(source="isActive")
