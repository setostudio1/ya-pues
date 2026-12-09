import ReminderPreviewList from '@/components/reminders/ReminderPreviewList';
import ReminderSettings from '@/components/reminders/ReminderSettings';
import RouteScreen from '@/components/ui/RouteScreen';

export default function RemindersScreen() {
  return (
    <RouteScreen title="Recordatorios" subtitle="Tus avisos" description="Prueba los avisos y elige tu recordatorio diario.">
      <ReminderSettings />
      <ReminderPreviewList />
    </RouteScreen>
  );
}
