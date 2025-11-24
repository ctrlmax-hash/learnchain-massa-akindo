import { useState } from 'react'
import type { Quiz } from '../types/contract'

interface QuizProps {
  quiz: Quiz
  moduleId: number
  enrollmentId: number
  onSubmit: (moduleId: number, answers: number[]) => Promise<void>
  isLoading: boolean
  currentScore?: number
  maxAttempts: number
  attemptCount: number
}

export const QuizComponent = ({
  quiz,
  moduleId,
  enrollmentId,
  onSubmit,
  isLoading,
  currentScore,
  maxAttempts,
  attemptCount,
}: QuizProps) => {
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(
    new Array(quiz.questions.length).fill(-1) // -1 = no answer selected
  )
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...selectedAnswers]
    newAnswers[questionIndex] = answerIndex
    setSelectedAnswers(newAnswers)
  }

  const handleSubmit = async () => {
    // Validate all questions have answers
    if (selectedAnswers.some((answer) => answer === -1)) {
      alert('Please answer all questions before submitting')
      return
    }

    try {
      setSubmitting(true)
      await onSubmit(moduleId, selectedAnswers)
      setSubmitted(true)
    } catch (error) {
      console.error('Error submitting quiz:', error)
      // Error is handled by the toast notification in the hook
    } finally {
      setSubmitting(false)
    }
  }

  const canRetake =
    maxAttempts === 0 || attemptCount < maxAttempts

  const handleRetry = () => {
    setSelectedAnswers(new Array(quiz.questions.length).fill(-1))
    setSubmitted(false)
  }

  if (submitted && currentScore !== undefined) {
    const passed = currentScore >= quiz.passingScore
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-bold text-blue-900 mb-4">Quiz Results</h3>

        <div className="space-y-4">
          <div
            className={`p-4 rounded-lg ${
              passed
                ? 'bg-green-100 border border-green-300'
                : 'bg-orange-100 border border-orange-300'
            }`}
          >
            <p
              className={`text-lg font-bold ${
                passed ? 'text-green-900' : 'text-orange-900'
              }`}
            >
              Your Score: <span className="text-2xl">{currentScore}%</span>
            </p>
            <p
              className={`text-sm mt-1 ${
                passed ? 'text-green-800' : 'text-orange-800'
              }`}
            >
              Required: {quiz.passingScore}%
            </p>
            {passed && (
              <p className="text-sm font-semibold text-green-700 mt-2">
                ✓ You passed this module!
              </p>
            )}
            {!passed && (
              <p className="text-sm font-semibold text-orange-700 mt-2">
                Keep learning and try again!
              </p>
            )}
          </div>

          {canRetake && (
            <button
              onClick={handleRetry}
              className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Retake Quiz
            </button>
          )}
          {!canRetake && (
            <p className="text-sm text-gray-600 text-center">
              Maximum attempts ({maxAttempts}) reached
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <h3 className="font-bold text-blue-900 mb-4">Module Quiz</h3>

      <div className="space-y-6">
        {/* Quiz Info */}
        <div className="flex items-center justify-between text-sm">
          <div>
            <span className="text-gray-600">Questions: </span>
            <span className="font-medium text-gray-900">{quiz.questions.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Passing Score: </span>
            <span className="font-medium text-gray-900">{quiz.passingScore}%</span>
          </div>
          <div>
            <span className="text-gray-600">Attempts: </span>
            <span className="font-medium text-gray-900">
              {attemptCount}/{maxAttempts === 0 ? '∞' : maxAttempts}
            </span>
          </div>
        </div>

        {/* Previous Score */}
        {currentScore !== undefined && !submitted && (
          <div className="p-3 bg-white rounded border border-blue-200">
            <p className="text-sm text-gray-600">
              Previous Score:{' '}
              <span className="font-bold text-gray-900">{currentScore}%</span>
            </p>
          </div>
        )}

        {/* Questions */}
        <div className="space-y-6 bg-white p-4 rounded-lg border border-blue-100">
          {quiz.questions.map((question, qIndex) => (
            <div key={qIndex} className="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
              <p className="font-semibold text-gray-900 mb-3">
                <span className="text-blue-600">Q{qIndex + 1}.</span> {question.questionText}
              </p>

              <div className="space-y-2 ml-6">
                {question.options.map((option, oIndex) => (
                  <label key={oIndex} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="radio"
                      name={`question-${qIndex}`}
                      value={oIndex}
                      checked={selectedAnswers[qIndex] === oIndex}
                      onChange={() => handleAnswerSelect(qIndex, oIndex)}
                      disabled={submitting || isLoading}
                      className="w-4 h-4 text-blue-600 cursor-pointer"
                    />
                    <span className="text-gray-700">{option}</span>
                  </label>
                ))}
              </div>

              <div className="mt-2 text-xs text-gray-500 ml-6">
                Points: {question.points}
              </div>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={submitting || isLoading}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Submitting...' : 'Submit Quiz'}
        </button>
      </div>
    </div>
  )
}
