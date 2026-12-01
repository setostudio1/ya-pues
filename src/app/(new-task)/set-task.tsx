import { router } from 'expo-router';
import { useState } from 'react';

import SetTask from '@/components/task-form/SetTask';
import { ROUTES } from '@/constants/routes';
import { useTaskDraft } from '@/context/TaskDraftContext';
import { isValidTitle, TITLE_ERROR } from '@/utils/tasks';

export default function SetTaskScreen() {
  const { draft, updateDraft } = useTaskDraft();
  const [error, setError] = useState('');

  function continueToSign() {
    const title = draft.title.trim();
    if (!isValidTitle(title)) {
      setError(TITLE_ERROR);
      return;
    }
    updateDraft({ title });
    router.push(ROUTES.sign);
  }

  return (
    <SetTask value={draft.title} intensity={draft.intensity} error={error} onContinue={continueToSign}
      description={draft.description} onDescriptionChange={(description) => updateDraft({ description })}
      calendar={draft.calendar} onCalendarChange={(calendar) => updateDraft({ calendar })}
      onChange={(title) => { updateDraft({ title }); setError(''); }}
      onIntensityChange={(intensity) => updateDraft({ intensity })} />
  );
}
