from calendar_import import import_weekly
from zoneinfo import ZoneInfo

meeting = {'start': '2026-03-23T09:00', 'tzid': 'Europe/London', 'count': 3}
for date in import_weekly(meeting):
    print(date.astimezone(ZoneInfo(meeting['tzid'])))
