import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { useLearnChain } from "../hooks/useLearnChain";
import { useMassaWallet } from "../hooks/useMassaWallet";
import type { Enrollment, Course } from "../types/contract";
import { CATEGORY_LABELS, LEVEL_LABELS } from "../config/contract";
import { EnrollmentStatus } from "../types/contract";

export const Learn = () => {
  const { enrollmentId: enrollmentIdParam } = useParams<{
    enrollmentId: string;
  }>();
  const enrollmentId = enrollmentIdParam ? Number(enrollmentIdParam) : 0;
  const { isConnected } = useMassaWallet();
  const { getEnrollmentInfo, getCourseInfo, completeCourseManually } =
    useLearnChain();

  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    if (!isConnected || !enrollmentId) {
      setError("Not connected or invalid enrollment ID");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const enrollmentData = await getEnrollmentInfo(enrollmentId);
        if (!enrollmentData) {
          setError("Enrollment not found");
          setLoading(false);
          return;
        }

        setEnrollment(enrollmentData);

        const courseData = await getCourseInfo(enrollmentData.courseId);
        setCourse(courseData);
        setError(null);
      } catch (err) {
        console.error("Error fetching enrollment data:", err);
        setError("Failed to load enrollment data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [enrollmentId, isConnected, getEnrollmentInfo, getCourseInfo]);

  const handlePreviousModule = () => {
    if (!enrollment || !course) return;
    if (enrollment.currentModuleIndex > 0) {
      setEnrollment({
        ...enrollment,
        currentModuleIndex: enrollment.currentModuleIndex - 1,
      });
    }
  };

  const handleNextModule = () => {
    if (!enrollment || !course) return;
    if (enrollment.currentModuleIndex < course.modules.length - 1) {
      setEnrollment({
        ...enrollment,
        currentModuleIndex: enrollment.currentModuleIndex + 1,
      });
    }
  };

  const handleCompleteCourse = async () => {
    if (!enrollment || !course) return;

    try {
      setNavigating(true);

      // Submit transaction to complete course and mint certificate
      await completeCourseManually(enrollmentId);

      // Refresh enrollment data to show updated status
      const enrollmentData = await getEnrollmentInfo(enrollmentId);
      if (enrollmentData) {
        setEnrollment(enrollmentData);
      }
    } catch (error) {
      console.error("Failed to complete course:", error);
    } finally {
      setNavigating(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="flex justify-center items-center bg-gray-50 min-h-screen">
        <div className="text-center">
          <h2 className="mb-2 font-bold text-gray-900 text-2xl">
            Wallet Not Connected
          </h2>
          <p className="text-gray-600">
            Please connect your wallet to view this course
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
          <p className="text-gray-600">Loading course content...</p>
        </div>
      </div>
    );
  }

  if (error || !enrollment || !course) {
    return (
      <div className="flex justify-center items-center bg-gray-50 min-h-screen">
        <div className="text-center">
          <h2 className="mb-2 font-bold text-gray-900 text-2xl">Error</h2>
          <p className="mb-6 text-gray-600">{error || "Course not found"}</p>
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

  const progress =
    course.modules.length > 0
      ? Math.round(
          (enrollment.modulesCompleted.length / course.modules.length) * 100
        )
      : 0;

  const currentModule = course.modules[enrollment.currentModuleIndex];

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white border-gray-200 border-b">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
          <div className="flex justify-between items-center mb-4">
            <div className="flex-1">
              <Link
                to="/my-courses"
                className="inline-block mb-2 font-medium text-blue-600 hover:text-blue-700 text-sm"
              >
                ← Back to My Courses
              </Link>
              <h1 className="font-bold text-gray-900 text-3xl">
                {course.title}
              </h1>
              <p className="mt-2 text-gray-600">{course.description}</p>
            </div>
          </div>

          {/* Course Metadata */}
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="bg-blue-100 px-3 py-1 rounded-full font-medium text-blue-800">
              {CATEGORY_LABELS[course.category] || "Unknown"}
            </span>
            <span className="bg-yellow-100 px-3 py-1 rounded-full font-medium text-yellow-800">
              {LEVEL_LABELS[course.level] || "Unknown"}
            </span>
            <div className="flex items-center gap-1 text-gray-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span>{course.modules.length} modules</span>
            </div>
            {/* <span className="text-gray-600">
              ⏱️ {course.totalDuration}h total
            </span> */}
          </div>
        </div>
      </div>

      {/* Completion Banner */}
      {enrollment.status === EnrollmentStatus.Completed && (
        <div className="bg-purple-50 border-purple-200 border-b">
          <div className="mx-auto px-4 sm:px-6 lg:px-8 py-4 max-w-7xl">
            <div className="flex items-center gap-3 bg-white shadow-sm px-4 py-3 border-2 border-purple-200 rounded-lg">
              <svg
                className="flex-shrink-0 w-8 h-8 text-purple-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="flex-1">
                <h3 className="font-bold text-purple-900 text-lg">
                  🎉 Course Completed!
                </h3>
                <p className="text-purple-700 text-sm">
                  Congratulations! You have successfully completed this course.
                </p>
              </div>
              <Link
                to="/certificates"
                className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg font-medium text-white text-sm whitespace-nowrap transition-colors"
              >
                View Certificate
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-12 max-w-7xl">
        <div className="gap-8 grid grid-cols-3">
          {/* Modules Sidebar */}
          <div className="col-span-1">
            <div className="bg-white shadow-sm p-6 border border-gray-200 rounded-xl">
              <h3 className="mb-4 font-bold text-gray-900">Course Modules</h3>
              <div className="space-y-2">
                {course.modules.map((module, index) => {
                  const isCompleted =
                    enrollment.modulesCompleted.includes(index);
                  const isCurrent = enrollment.currentModuleIndex === index;

                  return (
                    <div
                      key={index}
                      className={`p-3 rounded-lg transition-colors ${
                        isCurrent
                          ? "bg-blue-100 border-2 border-blue-500"
                          : isCompleted
                          ? "bg-green-50 border border-green-200"
                          : "bg-gray-50 border border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isCompleted && (
                          <span className="font-bold text-green-600">✓</span>
                        )}
                        <span className="font-medium text-gray-900 text-sm">
                          {index + 1}. {module.title}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Course Content */}
          <div className="col-span-2">
            <div className="bg-white shadow-sm p-8 border border-gray-200 rounded-xl">
              {currentModule ? (
                <>
                  <div className="mb-8">
                    <h2 className="mb-2 font-bold text-gray-900 text-2xl">
                      Module {enrollment.currentModuleIndex + 1}:{" "}
                      {currentModule.title}
                    </h2>
                    <p className="text-gray-600">{currentModule.description}</p>
                  </div>

                  {/* <div className="bg-blue-50 mb-8 p-6 border border-blue-200 rounded-lg">
                    <h3 className="mb-4 font-bold text-blue-900">
                      Module Details
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="text-gray-600">Duration: </span>
                        <span className="font-medium text-gray-900">
                          {currentModule.estimatedDuration} minutes
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Content Type: </span>
                        <span className="font-medium text-gray-900">
                          {currentModule.contentType === 0
                            ? "Video"
                            : currentModule.contentType === 1
                            ? "Article"
                            : currentModule.contentType === 2
                            ? "Interactive"
                            : "Quiz"}
                        </span>
                      </div>
                    </div>
                  </div> */}

                  {/* Module Content (Markdown) */}
                  <div className="mb-8 max-w-none prose prose-slate">
                    <div className="bg-white p-6 border border-gray-200 rounded-lg">
                      <h3 className="mb-4 font-bold text-gray-900 text-lg">
                        Module Content
                      </h3>
                      {currentModule.content ? (
                        <ReactMarkdown
                          components={{
                            h1: ({ node, ...props }) => (
                              <h1
                                className="mt-6 mb-4 font-bold text-gray-900 text-3xl"
                                {...props}
                              />
                            ),
                            h2: ({ node, ...props }) => (
                              <h2
                                className="mt-5 mb-3 font-bold text-gray-900 text-2xl"
                                {...props}
                              />
                            ),
                            h3: ({ node, ...props }) => (
                              <h3
                                className="mt-4 mb-2 font-bold text-gray-900 text-xl"
                                {...props}
                              />
                            ),
                            p: ({ node, ...props }) => (
                              <p
                                className="mb-4 text-gray-700 leading-relaxed"
                                {...props}
                              />
                            ),
                            ul: ({ node, ...props }) => (
                              <ul
                                className="space-y-2 mb-4 text-gray-700 list-disc list-inside"
                                {...props}
                              />
                            ),
                            ol: ({ node, ...props }) => (
                              <ol
                                className="space-y-2 mb-4 text-gray-700 list-decimal list-inside"
                                {...props}
                              />
                            ),
                            li: ({ node, ...props }) => (
                              <li className="ml-4" {...props} />
                            ),
                            code: ({ node, inline, ...props }: any) =>
                              inline ? (
                                <code
                                  className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-red-600 text-sm"
                                  {...props}
                                />
                              ) : (
                                <code
                                  className="block bg-gray-200 my-4 p-4 rounded-lg overflow-x-auto font-mono text-sm"
                                  {...props}
                                />
                              ),
                            pre: ({ node, ...props }) => (
                              <pre
                                className="bg-gray-200 my-4 rounded-lg overflow-hidden"
                                {...props}
                              />
                            ),
                            a: ({ node, ...props }) => (
                              <a
                                className="text-blue-600 hover:text-blue-700 underline"
                                {...props}
                              />
                            ),
                            blockquote: ({ node, ...props }) => (
                              <blockquote
                                className="my-4 pl-4 border-gray-300 border-l-4 text-gray-600 italic"
                                {...props}
                              />
                            ),
                          }}
                        >
                          {currentModule.content}
                        </ReactMarkdown>
                      ) : (
                        <p className="text-gray-500 italic">
                          No content available for this module.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 mt-8">
                    {enrollment.currentModuleIndex > 0 && (
                      <button
                        onClick={handlePreviousModule}
                        disabled={navigating}
                        className="bg-gray-200 hover:bg-gray-300 disabled:opacity-50 px-6 py-2 rounded-lg font-medium text-gray-900 transition-colors disabled:cursor-not-allowed"
                      >
                        Previous Module
                      </button>
                    )}
                    {enrollment.currentModuleIndex <
                      course.modules.length - 1 && (
                      <button
                        onClick={handleNextModule}
                        disabled={navigating}
                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-6 py-2 rounded-lg font-medium text-white transition-colors disabled:cursor-not-allowed"
                      >
                        Next Module
                      </button>
                    )}
                    {enrollment.currentModuleIndex ===
                      course.modules.length - 1 && (
                      <button
                        onClick={handleCompleteCourse}
                        disabled={
                          navigating ||
                          enrollment.status === EnrollmentStatus.Completed
                        }
                        className="bg-green-600 hover:bg-green-700 disabled:opacity-50 px-6 py-2 rounded-lg font-medium text-white transition-colors disabled:cursor-not-allowed"
                      >
                        {enrollment.status === EnrollmentStatus.Completed
                          ? "✓ Course Completed"
                          : "Complete Course"}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-gray-600">No modules available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
