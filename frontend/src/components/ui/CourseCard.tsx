import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import type { Course, Enrollment } from "../../types/contract";
import {
  CATEGORY_LABELS,
  LEVEL_LABELS,
  fromNanoMAS,
} from "../../config/contract";
import { useLearnChain } from "../../hooks/useLearnChain";
import { EnrollmentStatus } from "../../types/contract";

interface CourseCardProps {
  course: Course;
  isEnrolled?: boolean;
  enrollmentId?: number;
  enrollment?: Enrollment;
}

export const CourseCard = ({
  course,
  isEnrolled = false,
  enrollmentId,
  enrollment,
}: CourseCardProps) => {
  const { getCourseStudentCount } = useLearnChain();
  const [studentCount, setStudentCount] = useState<number>(
    course.totalEnrollments
  );

  const categoryLabel = CATEGORY_LABELS[course.category] || "Unknown";
  const levelLabel = LEVEL_LABELS[course.level] || "Unknown";
  const priceInMAS = fromNanoMAS(course.price);
  const isCompleted = enrollment?.status === EnrollmentStatus.Completed;

  // Load real student count from storage
  useEffect(() => {
    const loadStudentCount = async () => {
      const count = await getCourseStudentCount(course.courseId);
      setStudentCount(count);
    };
    loadStudentCount();
  }, [course.courseId, getCourseStudentCount]);

  // Get level color
  const getLevelColor = (level: number) => {
    switch (level) {
      case 0:
        return "bg-green-100 text-green-800";
      case 1:
        return "bg-yellow-100 text-yellow-800";
      case 2:
        return "bg-orange-100 text-orange-800";
      case 3:
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const cardLink = isEnrolled
    ? `/learn/${enrollmentId}`
    : `/course/${course.courseId}`;

  return (
    <Link to={cardLink}>
      <div
        className={`group bg-white shadow-sm hover:shadow-lg border rounded-xl overflow-hidden transition-all cursor-pointer ${
          isEnrolled ? "border-green-200" : "border-gray-200"
        }`}
      >
        {/* Course Image */}
        <div className="relative bg-gradient-to-br from-blue-400 to-purple-500 h-48 overflow-hidden">
          {course.imageHash ? (
            <img
              src={course.imageHash}
              alt={course.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex justify-center items-center w-full h-full">
              <span className="opacity-50 font-bold text-white text-4xl">
                {course.title.charAt(0)}
              </span>
            </div>
          )}
          {/* Category Badge */}
          <div className="top-3 left-3 absolute">
            <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full font-medium text-gray-800 text-xs">
              {categoryLabel}
            </span>
          </div>
          {/* Level Badge */}
          <div className="top-3 right-3 absolute">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${getLevelColor(
                course.level
              )}`}
            >
              {levelLabel}
            </span>
          </div>
          {/* Enrollment Badge */}
          {isEnrolled && (
            <div className="bottom-3 left-3 absolute">
              {isCompleted ? (
                <span className="bg-purple-500 px-3 py-1 rounded-full font-medium text-white text-xs">
                  ✓ Completed
                </span>
              ) : (
                <span className="bg-green-500 px-3 py-1 rounded-full font-medium text-white text-xs">
                  ✓ Already Purchased
                </span>
              )}
            </div>
          )}
        </div>

        {/* Course Info */}
        <div className="p-5">
          <h3 className="mb-2 font-bold text-gray-900 group-hover:text-blue-600 text-lg line-clamp-2 transition-colors">
            {course.title}
          </h3>

          <p className="mb-4 text-gray-600 text-sm line-clamp-2">
            {course.description}
          </p>

          {/* Stats */}
          <div className="flex items-center gap-4 mb-4 text-gray-500 text-xs">
            <div className="flex items-center gap-1">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              <span>{course.modules.length} modules</span>
            </div>
            {/* <div className="flex items-center gap-1">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{course.totalDuration}h</span>
            </div> */}
            <div className="flex items-center gap-1">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span>{studentCount} students</span>
            </div>
          </div>

          {/* Price and Action */}
          <div className="flex justify-between items-center pt-4 border-gray-100 border-t">
            {isEnrolled ? (
              <div
                className={`font-semibold text-sm ${
                  isCompleted ? "text-purple-600" : "text-green-600"
                }`}
              >
                {isCompleted ? "✓ Completed" : "✓ Your Course"}
              </div>
            ) : (
              <div>
                <span className="font-bold text-gray-900 text-2xl">
                  {priceInMAS}
                </span>
                <span className="ml-1 text-gray-500 text-sm">MAS</span>
              </div>
            )}
            <div
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                isCompleted
                  ? "bg-purple-50 group-hover:bg-purple-600 text-purple-600 group-hover:text-white"
                  : isEnrolled
                  ? "bg-green-50 group-hover:bg-green-600 text-green-600 group-hover:text-white"
                  : "bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white"
              }`}
            >
              {isCompleted
                ? "View Certificate"
                : isEnrolled
                ? "Continue Learning"
                : "View Course"}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};
