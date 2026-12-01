export function emptyKillRecord() {
  return { month: null, day: null, hour: null, minute: null, kills: null, kph: null };
}

export function createInitialKillRecords() {
  return [emptyKillRecord(), emptyKillRecord()];
}

export function hasKillRecordInput(record) {
  return ['month', 'day', 'hour', 'minute', 'kills'].some(key => record?.[key] != null && record[key] !== '');
}

export function isCompleteKillRecord(record) {
  return [record.month, record.day, record.hour, record.minute, record.kills].every(
    val => typeof val === 'number' && !Number.isNaN(val) && val !== null
  );
}

/**
 * Mutate or return recalculated kills-per-hour across consecutive rows.
 */
export function recalculateKPHs(records) {
  return records.map((record, i) => {
    if (i === 0) {
      return { ...record, kph: null };
    }
    const prevRecord = records[i - 1];
    if (isCompleteKillRecord(record) && isCompleteKillRecord(prevRecord)) {
      const currentTime = new Date(2000, record.month - 1, record.day, record.hour, record.minute);
      const prevTime = new Date(2000, prevRecord.month - 1, prevRecord.day, prevRecord.hour, prevRecord.minute);
      const timeDiffMinutes = (currentTime.getTime() - prevTime.getTime()) / (1000 * 60);
      const killDiff = record.kills - prevRecord.kills;
      const kph = timeDiffMinutes > 0 ? Math.round((killDiff / timeDiffMinutes) * 60) : 0;
      return { ...record, kph };
    }
    return { ...record, kph: null };
  });
}
