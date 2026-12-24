from rest_framework.permissions import BasePermission

CRM_LEAD_PERMISSIONS = [
    "leads",
    "leads_view",
    "leads_add",
    "leads_assign",
    "leads_bulk_upload",
]
WORK_PAGE_PERMISSIONS = ["tasks2do", "daily_worklist"]


def has_permission(perm_list: list, key: str) -> bool:
    if key in perm_list:
        return True
    if key == "leads":
        return any(p in perm_list for p in CRM_LEAD_PERMISSIONS)
    if key in CRM_LEAD_PERMISSIONS:
        return "leads" in perm_list
    if key in WORK_PAGE_PERMISSIONS:
        return key in perm_list
    return False


class IsAuthenticatedAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(getattr(request, "user", None) and getattr(request.user, "is_authenticated", False))


class IsSuperadmin(BasePermission):
    def has_permission(self, request, view):
        u = getattr(request, "user", None)
        if not u or not getattr(u, "is_authenticated", False):
            return False
        return getattr(u, "role", None) == "superadmin"


def require_permission(key: str):
    class _Permission(BasePermission):
        def has_permission(self, request, view):
            u = getattr(request, "user", None)
            if not u or not getattr(u, "is_authenticated", False):
                return False
            if u.role == "superadmin":
                return True
            perms = u.permissions if isinstance(u.permissions, list) else []
            return has_permission(perms, key)

    return _Permission


def require_any_permission(keys: list[str]):
    class _AnyPermission(BasePermission):
        def has_permission(self, request, view):
            u = getattr(request, "user", None)
            if not u or not getattr(u, "is_authenticated", False):
                return False
            if u.role == "superadmin":
                return True
            perms = u.permissions if isinstance(u.permissions, list) else []
            return any(has_permission(perms, k) for k in keys)

    return _AnyPermission
