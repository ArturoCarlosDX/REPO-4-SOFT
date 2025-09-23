from django.db import models

class Cita(models.Model):
    calendarId = models.CharField(max_length=100)
    locationId = models.CharField(max_length=100)
    contactId = models.CharField(max_length=100)
    startTime = models.DateTimeField()
    endTime = models.DateTimeField(null=True, blank=True)
    createdAt = models.DateTimeField(auto_now_add=True)
    description = models.TextField()
    title = models.CharField(max_length=255)

    def __str__(self):
        return self.title
    
    class Meta:
        db_table = 'citas'