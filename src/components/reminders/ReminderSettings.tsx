import { useState } from 'react';

import DailyReminderForm from '@/components/reminders/DailyReminderForm';
import DailyReminderStatus from '@/components/reminders/DailyReminderStatus';
import TaskRemindersCard from '@/components/reminders/TaskRemindersCard';

export default function ReminderSettings() {
  const [savedCount, setSavedCount] = useState(0);
  return <>
    <TaskRemindersCard />
    <DailyReminderStatus key={savedCount} />
    <DailyReminderForm onSaved={() => setSavedCount((count) => count + 1)} />
  </>;
}
