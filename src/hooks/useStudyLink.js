import { useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { studyLanguage, withStudyLanguage } from '@/lib/study-navigation';

export default function useStudyLink() {
  const { search, hash } = useLocation();
  const language = studyLanguage(search, hash);
  return useCallback(href => withStudyLanguage(href, language), [language]);
}
