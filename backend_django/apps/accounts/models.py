from django.db import models


class AdminRoleTemplate(models.Model):
    name = models.CharField(max_length=120, unique=True)
    description = models.CharField(max_length=255, null=True, blank=True)
    permissions = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = "admin_role_templates"


class AdminUser(models.Model):
    email = models.CharField(max_length=255, unique=True)
    username = models.CharField(max_length=64, unique=True, null=True, blank=True)
    full_name = models.CharField(max_length=255, null=True, blank=True)
    role = models.CharField(max_length=32, default="superadmin")
    is_active = models.IntegerField(default=1)
    permissions = models.TextField(null=True, blank=True)
    access_mode = models.CharField(max_length=16, default="custom")
    role_template_id = models.IntegerField(null=True, blank=True)
    password = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "admin_users"


class ActivityLog(models.Model):
    user_id = models.IntegerField(null=True, blank=True)
    username = models.CharField(max_length=255, null=True, blank=True)
    full_name = models.CharField(max_length=255, null=True, blank=True)
    event_type = models.CharField(max_length=32)
    page_path = models.CharField(max_length=500, null=True, blank=True)
    ip_address = models.CharField(max_length=100, null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "activity_logs"
