class NoLiveMigrationsRouter:
    """Prevent Django from ever creating, altering, or dropping tables in `default` (MySQL)."""

    def db_for_read(self, model, **hints):
        return "default"

    def db_for_write(self, model, **hints):
        return "default"

    def allow_relation(self, obj1, obj2, **hints):
        return True

    def allow_migrate(self, db, app_label, model_name=None, **hints):
        if db == "default":
            return False
        return db == "internal"
