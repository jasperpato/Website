import os
import tempfile
from datetime import datetime

from django.contrib.admin.views.decorators import staff_member_required
from django.core.management import call_command
from django.http import FileResponse, HttpResponseForbidden


@staff_member_required
def backup(request):
    if not request.user.is_superuser:
        return HttpResponseForbidden()

    fd, path = tempfile.mkstemp(suffix=".json")
    os.close(fd)
    try:
        call_command(
            "dumpdata",
            exclude=["contenttypes", "auth.permission", "admin.logentry", "sessions"],
            use_natural_foreign_keys=True,
            indent=2,
            output=path,
        )
    except Exception:
        os.remove(path)
        raise

    f = open(path, "rb")
    os.remove(path)  # the open handle stays readable after unlink on macOS/Linux
    filename = f"backup-{datetime.now():%Y%m%d-%H%M%S}.json"
    return FileResponse(f, as_attachment=True, filename=filename, content_type="application/json")
