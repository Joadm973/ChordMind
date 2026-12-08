import { useLayoutEffect, useState } from 'react'
import { PYRAMID } from '../../data/pyramid'
import { useLearningProgress } from '../../hooks/useLearningProgress'
import { useBack } from '../../hooks/useBack'
import LearnHome from './LearnHome'
import LevelView from './LevelView'
import LessonView from './LessonView'
import Workshop from './Workshop'
import { WORKSHOPS } from './workshops'

const ALL_LESSONS = PYRAMID.flatMap((level) =>
  level.lessons.map((lesson) => ({ ...lesson, levelId: level.id }))
)

export default function Learn() {
  const { isLessonCompleted, isLessonUnlocked, isLevelUnlocked, completeLesson } =
    useLearningProgress()
  const [view, setView] = useState({ screen: 'home' })

  // After the new view commits, do not keep the previous lesson's scroll position.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [view])

  // Bouton « Retour » de l'en-tête : leçon → niveau → accueil
  const parent =
    view.screen === 'lesson'
      ? {
          screen: 'level',
          levelId: ALL_LESSONS.find((l) => l.id === view.lessonId)?.levelId
        }
      : view.screen === 'level' || view.screen === 'workshop'
        ? { screen: 'home' }
        : null
  useBack(parent && (() => setView(parent)), 'Apprendre')

  function openWorkshop(id) {
    setView({ screen: 'workshop', id })
  }

  const getLevelProgress = (levelId) => {
    const level = PYRAMID.find((l) => l.id === levelId)
    const completed = level.lessons.filter((lesson) => isLessonCompleted(lesson.id)).length
    return { completed, total: level.lessons.length }
  }

  if (view.screen === 'workshop') {
    return <Workshop key={view.id} lesson={WORKSHOPS.find(lesson => lesson.id === view.id)} />
  }

  if (view.screen === 'lesson') {
    const lesson = ALL_LESSONS.find((l) => l.id === view.lessonId)
    const levelLessons = PYRAMID.find((l) => l.id === lesson.levelId).lessons
    const lessonIndex = levelLessons.findIndex((l) => l.id === lesson.id)
    const nextLesson = levelLessons[lessonIndex + 1]

    return (
      <LessonView
        key={lesson.id}
        lesson={lesson}
        alreadyCompleted={isLessonCompleted(lesson.id)}
        onLessonPassed={completeLesson}
        hasNextLesson={Boolean(nextLesson)}
        onNextLesson={() => nextLesson && setView({ screen: 'lesson', lessonId: nextLesson.id })}
      />
    )
  }

  if (view.screen === 'level') {
    const level = PYRAMID.find((l) => l.id === view.levelId)
    return (
      <LevelView
        level={level}
        isLessonUnlocked={isLessonUnlocked}
        isLessonCompleted={isLessonCompleted}
        onSelectLesson={(lessonId) => setView({ screen: 'lesson', lessonId })}
      />
    )
  }

  return (
    <LearnHome
      levels={PYRAMID}
      isLevelUnlocked={isLevelUnlocked}
      getLevelProgress={getLevelProgress}
      onSelectLevel={(levelId) => setView({ screen: 'level', levelId })}
      workshops={WORKSHOPS}
      onSelectWorkshop={openWorkshop}
    />
  )
}
