import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useMassaWallet } from "../hooks/useMassaWallet";
import { useLearnChain } from "../hooks/useLearnChain";
import type { Enrollment, Course } from "../types/contract";
import { CourseCard } from "../components/ui/CourseCard";

interface EnrollmentWithCourse {
  enrollment: Enrollment;
  course: Course | null;
}

export const MyCourses = () => {
  const { isConnected, account } = useMassaWallet();
  const { getStudentCourses, getEnrollmentInfo, getCourseInfo } =
    useLearnChain();
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isConnected || !account) return;

    const fetchEnrollments = async () => {
      setLoading(true);
      try {
        // Get enrollment IDs for this student
        const enrollmentIds = await getStudentCourses(account.address);
        console.log("Found enrollments:", enrollmentIds);

        if (enrollmentIds.length === 0) {
          setEnrollments([]);
          setLoading(false);
          return;
        }

        // Fetch details for each enrollment
        const enrollmentData: EnrollmentWithCourse[] = [];
        for (const enrollmentId of enrollmentIds) {
          const enrollment = await getEnrollmentInfo(enrollmentId);
          if (enrollment) {
            const course = await getCourseInfo(enrollment.courseId);
            enrollmentData.push({
              enrollment,
              course,
            });
          }
        }

        setEnrollments(enrollmentData);
      } catch (error) {
        console.error("Error fetching enrollments:", error);
        setEnrollments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollments();
  }, [
    isConnected,
    account,
    getStudentCourses,
    getEnrollmentInfo,
    getCourseInfo,
  ]);

  if (!isConnected) {
    return (
      <div className="flex justify-center items-center bg-gray-50 min-h-screen">
        <div className="text-center">
          <svg
            className="mx-auto mb-4 w-16 h-16 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <h2 className="mb-2 font-bold text-gray-900 text-2xl">
            Wallet Not Connected
          </h2>
          <p className="mb-6 text-gray-600">
            Connect your wallet to view your courses
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center bg-gray-50 min-h-screen">
        <div className="text-center">
          <div className="mx-auto mb-4 border-blue-600 border-b-2 rounded-full w-12 h-12 animate-spin"></div>
          <p className="text-gray-600">Loading your courses...</p>
        </div>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-12 max-w-7xl">
          <h1 className="mb-8 font-bold text-gray-900 text-3xl">My Courses</h1>

          <div className="bg-white shadow-sm p-12 border border-gray-200 rounded-xl text-center">
            <svg
              className="mx-auto mb-4 w-16 h-16 text-gray-400"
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
            <h2 className="mb-2 font-semibold text-gray-900 text-xl">
              No Enrolled Courses Yet
            </h2>
            <p className="mb-6 text-gray-600">
              Start your learning journey by enrolling in a course
            </p>
            <Link
              to="/"
              className="inline-block bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-medium text-white transition-colors"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-12 max-w-7xl">
        <h1 className="mb-8 font-bold text-gray-900 text-3xl">My Courses</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((item) => (
            item.course && (
              <CourseCard
                key={item.enrollment.enrollmentId}
                course={item.course}
                isEnrolled={true}
                enrollmentId={item.enrollment.enrollmentId}
                enrollment={item.enrollment}
              />
            )
          ))}
        </div>
      </div>
    </div>
  );
};
