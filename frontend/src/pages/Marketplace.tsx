import { useState, useEffect } from 'react'
import { CourseCard } from '../components/ui/CourseCard'
import { useLearnChain } from '../hooks/useLearnChain'
import { useMassaWallet } from '../hooks/useMassaWallet'
import { CATEGORY_LABELS } from '../config/contract'
import type { Course, Enrollment } from '../types/contract'

interface EnrollmentMap {
  [courseId: number]: number // courseId -> enrollmentId
}

export const Marketplace = () => {
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<number>>(new Set())
  const [enrollmentMap, setEnrollmentMap] = useState<EnrollmentMap>({})
  const [enrollments, setEnrollments] = useState<Map<number, Enrollment>>(new Map())

  const { getAllCourses, getStudentCourses, getEnrollmentInfo } = useLearnChain()
  const { isConnected, account } = useMassaWallet()

  // Load courses and check enrollments
  useEffect(() => {
    const loadCoursesAndEnrollments = async () => {
      setIsLoading(true)
      try {
        // Load all courses
        const fetchedCourses = await getAllCourses()
        setCourses(fetchedCourses)

        // Load user enrollments if connected
        if (isConnected && account) {
          const enrollmentIds = await getStudentCourses(account.address)
          const enrolled = new Set<number>()
          const enrollMap: EnrollmentMap = {}
          const enrollmentObjs = new Map<number, Enrollment>()

          for (const enrollmentId of enrollmentIds) {
            const enrollment = await getEnrollmentInfo(enrollmentId)
            if (enrollment) {
              enrolled.add(enrollment.courseId)
              enrollMap[enrollment.courseId] = enrollmentId
              enrollmentObjs.set(enrollment.courseId, enrollment)
            }
          }

          setEnrolledCourseIds(enrolled)
          setEnrollmentMap(enrollMap)
          setEnrollments(enrollmentObjs)
        } else {
          setEnrolledCourseIds(new Set())
          setEnrollmentMap({})
          setEnrollments(new Map())
        }
      } catch (error) {
        console.error('Error loading courses:', error)
        setCourses([])
        setEnrolledCourseIds(new Set())
        setEnrollmentMap({})
      } finally {
        setIsLoading(false)
      }
    }

    loadCoursesAndEnrollments()
  }, [getAllCourses, getStudentCourses, getEnrollmentInfo, isConnected, account])

  const filteredCourses =
    selectedCategory === 'all'
      ? courses
      : courses.filter((course) => course.category === selectedCategory)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Learn Blockchain on Massa
          </h1>
          <p className="text-xl text-blue-100 max-w-2xl">
            Discover courses taught by industry experts. Earn NFT certificates upon completion.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Courses
            </button>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <button
                key={value}
                onClick={() => setSelectedCategory(Number(value))}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedCategory === Number(value)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Course Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">No courses found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.courseId}
                course={course}
                isEnrolled={enrolledCourseIds.has(course.courseId)}
                enrollmentId={enrollmentMap[course.courseId]}
                enrollment={enrollments.get(course.courseId)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
