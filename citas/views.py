from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
import requests
from django.conf import settings
from .serializers import CitaSerializer
from .serializers import CalendarSerializer
from .serializers import AppointmentSerializer


# Vista para listar calendarios
class ListCalendarsView(APIView):
    def get(self, request):
        locationId = request.query_params.get("locationId")
        if not locationId:
            return Response({"error": "locationId is required"}, status=status.HTTP_400_BAD_REQUEST)

        url = f"https://services.leadconnectorhq.com/calendars/?locationId={locationId}"
        headers = {
            "Authorization": f"Bearer {settings.GHL_API_TOKEN}",
            "Version": "2021-07-28",
            "Content-Type": "application/json"
        }

        try:
            response = requests.get(url, headers=headers)
            response.raise_for_status()
        except requests.exceptions.HTTPError:
            return Response(response.json(), status=response.status_code)
        except requests.exceptions.RequestException as e:
            return Response({"error": f"Network error: {str(e)}"}, status=500)

        data = response.json().get("calendars", [])
        serializer = CalendarSerializer(data, many=True)
        return Response(serializer.data, status=200)
    
    
# Vista para listar citas
class ListAppointmentsView(APIView):
    def get(self, request):
        locationId = request.query_params.get("locationId")
        if not locationId:
            return Response({"error": "locationId is required"}, status=status.HTTP_400_BAD_REQUEST)

        url = f"https://services.leadconnectorhq.com/appointments/?locationId={locationId}"
        headers = {
            "Authorization": f"Bearer {settings.GHL_API_TOKEN}",
            "Version": "2021-07-28",
            "Content-Type": "application/json"
        }

        try:
            response = requests.get(url, headers=headers)
            response.raise_for_status()
        except requests.exceptions.HTTPError:
            return Response(response.json(), status=response.status_code)
        except requests.exceptions.RequestException as e:
            return Response({"error": f"Network error: {str(e)}"}, status=500)

        appointments = response.json().get("appointments", [])
        serializer = AppointmentSerializer(appointments, many=True)
        return Response(serializer.data, status=200)   
    

class CreateAppointmentView(APIView):
    def post(self, request):
        try:
            data = request.data
            print("Datos recibidos:", data)
            
            # -------------------------------
            # 1️⃣ Validar campos obligatorios
            # -------------------------------
            required_fields = ["calendarId", "locationId", "contactId", "startTime"]
            missing_fields = [f for f in required_fields if f not in data]
            if missing_fields:
                return Response(
                    {"error": f"Faltan campos obligatorios: {', '.join(missing_fields)}"},
                    status=400
                )

            # -------------------------------
            # 2️⃣ Preparar payload para GHL
            # -------------------------------
            payload = {
                "calendarId": data["calendarId"],
                "locationId": data["locationId"],
                "contactId": data["contactId"],
                "startTime": data["startTime"],
                "endTime": data.get("endTime"),
                "title": data.get("title", "Cita sin título"),
                "description": data.get("description", "")
            }

            # -------------------------------
            # 3️⃣ Validar y guardar la cita localmente
            # -------------------------------
            serializer = CitaSerializer(data=payload)
            if serializer.is_valid():
                serializer.save()  # Guardamos la cita localmente en la base de datos

                # -------------------------------
                # 4️⃣ Enviar la cita a GHL
                # -------------------------------
                url = f"{settings.GHL_API_BASE}/calendars/events/appointments/"
                headers = {
                    "Authorization": f"Bearer {settings.GHL_API_TOKEN}",
                    "Version": "2021-04-15",
                    "Content-Type": "application/json"
                }
                response = requests.post(url, headers=headers, json=payload)

                # -------------------------------
                # 5️⃣ Retornar la respuesta de GHL
                # -------------------------------
                try:
                    return Response(response.json(), status=response.status_code)
                except Exception:
                    return Response({
                        "error": "Respuesta no JSON",
                        "status": response.status_code,
                        "body": response.text
                    }, status=response.status_code)

            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            import traceback
            tb = traceback.format_exc()
            return Response({"error": str(e), "traceback": tb}, status=500)
