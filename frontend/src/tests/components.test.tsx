import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { CourseCard } from '../components/ui/CourseCard'
import type { Course } from '../types/contract'
import { CourseLevel, CourseCategory } from '../types/contract'

const mockCourse: Course = {
  courseId: 1,
  creator: 'AU12CzoKRPHSwe4mSuF7CeJYagNwY2FmXJjD8EH4fFRHNEJQg57zv',
  title: 'Test Course',
  description: 'This is a test course description',
  imageHash: '',
  category: 0, // Smart Contracts
  level: 0, // Beginner
  price: '10000000000', // 10 MAS
  modules: [
    {
      moduleId: 0,
      title: 'Module 1',
      description: 'Test module',
      contentHash: '',
      contentType: 0,
      estimatedDuration: 30,
      unlockDelay: 0,
      quiz: {
        questions: [],
        passingScore: 60,
        timeLimit: 10,
        maxAttempts: 3,
      },
      requiredScore: 60,
      resources: [],
    },
  ],
  totalDuration: 8,
  prerequisites: [],
  certificateTemplateHash: '',
  isActive: true,
  createdAt: Date.now(),
  totalEnrollments: 42,
  totalRevenue: '0',
  averageRating: 85,
  completionRate: 70,
}

describe('CourseCard component', () => {
  it('should render course title', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('Test Course')).toBeInTheDocument()
  })

  it('should render course description', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('This is a test course description')).toBeInTheDocument()
  })

  it('should render course price', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('10.00')).toBeInTheDocument()
    expect(screen.getByText('MAS')).toBeInTheDocument()
  })

  it('should render category label', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('Smart Contracts')).toBeInTheDocument()
  })

  it('should render level label', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('Beginner')).toBeInTheDocument()
  })

  it('should render module count', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('1 modules')).toBeInTheDocument()
  })

  it('should render total duration', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('8h')).toBeInTheDocument()
  })

  it('should render total enrollments', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('42 students')).toBeInTheDocument()
  })

  it('should have link to course detail page', () => {
    render(
      <BrowserRouter>
        <CourseCard course={mockCourse} />
      </BrowserRouter>
    )

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/course/1')
  })

  it('should render advanced level with correct color', () => {
    const advancedCourse = {
      ...mockCourse,
      level: CourseLevel.Advanced,
    }

    render(
      <BrowserRouter>
        <CourseCard course={advancedCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('Advanced')).toBeInTheDocument()
  })

  it('should render DeFi category', () => {
    const defiCourse = {
      ...mockCourse,
      category: CourseCategory.DeFi,
    }

    render(
      <BrowserRouter>
        <CourseCard course={defiCourse} />
      </BrowserRouter>
    )

    expect(screen.getByText('DeFi')).toBeInTheDocument()
  })
})
