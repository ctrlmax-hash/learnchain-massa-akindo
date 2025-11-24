import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLearnChain } from "../hooks/useLearnChain";
import { useMassaWallet } from "../hooks/useMassaWallet";
import type { Enrollment, Course } from "../types/contract";
import { EnrollmentStatus } from "../types/contract";
import { CertificateModal } from "../components/CertificateModal";

export const Certificates = () => {
  const { isConnected, account } = useMassaWallet();
  const { getStudentCourses, getEnrollmentInfo, getCourseInfo } =
    useLearnChain();

  const [completedCourses, setCompletedCourses] = useState<
    Array<{ enrollment: Enrollment; course: Course }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<{
    enrollment: Enrollment;
    course: Course;
  } | null>(null);

  useEffect(() => {
    if (!isConnected || !account) {
      setError("Wallet not connected");
      setLoading(false);
      return;
    }

    const fetchCompletedCourses = async () => {
      try {
        setLoading(true);

        // Fetch all student enrollments
        const enrollmentIds = await getStudentCourses(account.address);

        // Fetch each enrollment and filter for completed ones
        const completedData: Array<{ enrollment: Enrollment; course: Course }> =
          [];

        for (const enrollmentId of enrollmentIds) {
          const enrollment = await getEnrollmentInfo(enrollmentId);

          if (enrollment && enrollment.status === EnrollmentStatus.Completed) {
            const course = await getCourseInfo(enrollment.courseId);
            if (course) {
              completedData.push({ enrollment, course });
            }
          }
        }

        setCompletedCourses(completedData);
        setError(null);
      } catch (err) {
        console.error("Error fetching certificates:", err);
        setError("Failed to load certificates");
      } finally {
        setLoading(false);
      }
    };

    fetchCompletedCourses();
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
          <h2 className="mb-2 font-bold text-gray-900 text-2xl">
            Wallet Not Connected
          </h2>
          <p className="text-gray-600">
            Please connect your wallet to view your certificates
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
          <p className="text-gray-600">Loading your certificates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center bg-gray-50 min-h-screen">
        <div className="text-center">
          <h2 className="mb-2 font-bold text-gray-900 text-2xl">Error</h2>
          <p className="mb-6 text-gray-600">{error}</p>
          <Link
            to="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-medium text-white transition-colors"
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white border-gray-200 border-b">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-7xl">
          <h1 className="mb-2 font-bold text-gray-900 text-4xl">
            My Completed Courses
          </h1>
          <p className="text-gray-600 text-lg">
            Track your learning progress and achievements
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-12 max-w-7xl">
        {completedCourses.length === 0 ? (
          <div className="bg-white shadow-sm p-12 border border-gray-200 rounded-xl text-center">
            <div className="mx-auto mb-4 w-16 h-16 text-gray-400">
              <svg
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                />
              </svg>
            </div>
            <h3 className="mb-2 font-bold text-gray-900 text-xl">
              No Completed Courses Yet
            </h3>
            <p className="mb-6 text-gray-600">
              Complete a course to see it here!
            </p>
            <Link
              to="/"
              className="inline-block bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-medium text-white transition-colors"
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="gap-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {completedCourses.map(({ enrollment, course }) => {
              const completionDate = new Date(enrollment.completedAt);
              const enrollmentDate = new Date(enrollment.enrolledAt);
              const timeToCompleteDays =
                (completionDate.getTime() - enrollmentDate.getTime()) /
                (1000 * 60 * 60 * 24);
              const timeToComplete = Math.ceil(timeToCompleteDays);
              const timeToCompleteText =
                timeToCompleteDays < 1
                  ? "< 1 day"
                  : timeToComplete === 1
                  ? "1 day"
                  : timeToComplete < 7
                  ? `${timeToComplete} days`
                  : timeToComplete < 30
                  ? `${Math.ceil(timeToComplete / 7)} week${
                      Math.ceil(timeToComplete / 7) === 1 ? "" : "s"
                    }`
                  : `${Math.ceil(timeToComplete / 30)} month${
                      Math.ceil(timeToComplete / 30) === 1 ? "" : "s"
                    }`;

              return (
                <div
                  key={enrollment.enrollmentId}
                  className="group bg-white shadow-sm hover:shadow-md p-6 border border-gray-200 rounded-xl transition-all"
                >
                  {/* Certificate Icon */}
                  <div className="flex justify-center items-center bg-gradient-to-br from-blue-400 to-purple-500 mb-4 rounded-lg w-full h-32">
                    <svg
                      className="w-16 h-16 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                      />
                    </svg>
                  </div>

                  {/* Course Title */}
                  <h3 className="mb-2 font-bold text-gray-900 text-lg line-clamp-2">
                    {course.title}
                  </h3>

                  {/* Course Details */}
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Completed:</span>
                      <span className="font-medium text-gray-900">
                        {completionDate.toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Time to complete:</span>
                      <span className="font-medium text-gray-900">
                        {timeToCompleteText}
                      </span>
                    </div>
                  </div>

                  {/* Completion Badge */}
                  <div className="pt-4 border-gray-100 border-t">
                    <div className="bg-green-50 px-4 py-2 rounded-lg font-medium text-green-600 text-sm text-center">
                      ✓ Course Completed
                    </div>
                  </div>

                  {/* View Certificate Button */}
                  <div className="mt-4">
                    <button
                      onClick={() =>
                        setSelectedCertificate({ enrollment, course })
                      }
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 px-4 py-2 rounded-lg font-medium text-white transition-all flex items-center justify-center gap-2"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                      View Certificate
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Certificate Modal */}
      {selectedCertificate && (
        <CertificateModal
          isOpen={!!selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
          course={selectedCertificate.course}
          enrollment={selectedCertificate.enrollment}
        />
      )}
    </div>
  );
};
