import csv


def export_csv(readings, stream):
    writer = csv.writer(stream)
    writer.writerow(['sample', 'mass_ug'])
    for reading in readings:
        writer.writerow([reading['sample'], reading['mass']])
