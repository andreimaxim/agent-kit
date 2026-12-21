from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo


def import_weekly(event):
    zone = ZoneInfo(event['tzid'])
    local = datetime.fromisoformat(event['start']).replace(tzinfo=zone)
    start = local.astimezone(timezone.utc)
    return [start + timedelta(weeks=i) for i in range(event['count'])]
