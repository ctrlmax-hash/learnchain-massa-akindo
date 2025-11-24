import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMassaWallet } from "../hooks/useMassaWallet";
import { useLearnChain } from "../hooks/useLearnChain";
import { useTransactionToast } from "../hooks/useTransactionToast";
import { CATEGORY_LABELS, LEVEL_LABELS, fromNanoMAS } from "../config/contract";
import type { Course, Enrollment } from "../types/contract";
import { EnrollmentStatus } from "../types/contract";

export const CourseDetail = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { isConnected, account } = useMassaWallet();
  const {
    enrollInCourse,
    getCourseInfo,
    getStudentCourses,
    getEnrollmentInfo,
    getCourseStudentCount,
  } = useLearnChain();
  const toast = useTransactionToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [userEnrollmentId, setUserEnrollmentId] = useState<number | null>(null);
  const [userEnrollment, setUserEnrollment] = useState<Enrollment | null>(null);
  const [checkingEnrollment, setCheckingEnrollment] = useState(false);
  const [studentCount, setStudentCount] = useState<number>(0);

  useEffect(() => {
    const loadCourse = async () => {
      setIsLoading(true);
      try {
        const courseIdNumber = Number(courseId);
        const fetchedCourse = await getCourseInfo(courseIdNumber);

        if (fetchedCourse) {
          setCourse(fetchedCourse);
        } else {
          toast.showError("Course not found", "This course does not exist");
          navigate("/");
        }
      } catch (error) {
        toast.showError("Error loading course", String(error));
        navigate("/");
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId) {
      loadCourse();
    }
  }, [courseId, getCourseInfo]);

  // Load student count from storage
  useEffect(() => {
    const loadStudentCount = async () => {
      if (!courseId) return;
      const count = await getCourseStudentCount(Number(courseId));
      setStudentCount(count);
    };
    loadStudentCount();
  }, [courseId, getCourseStudentCount]);

  // Check if user is already enrolled in this course
  useEffect(() => {
    const checkEnrollment = async () => {
      if (!isConnected || !account || !courseId) {
        setUserEnrollmentId(null);
        setUserEnrollment(null);
        return;
      }

      setCheckingEnrollment(true);
      try {
        const courseIdNumber = Number(courseId);
        const enrollmentIds = await getStudentCourses(account.address);

        // Check each enrollment to see if it matches this course
        for (const enrollmentId of enrollmentIds) {
          const enrollment = await getEnrollmentInfo(enrollmentId);
          if (enrollment && enrollment.courseId === courseIdNumber) {
            setUserEnrollmentId(enrollmentId);
            setUserEnrollment(enrollment);
            return;
          }
        }

        // Not enrolled in this course
        setUserEnrollmentId(null);
        setUserEnrollment(null);
      } catch (error) {
        setUserEnrollmentId(null);
        setUserEnrollment(null);
      } finally {
        setCheckingEnrollment(false);
      }
    };

    checkEnrollment();
  }, [isConnected, account, courseId, getStudentCourses, getEnrollmentInfo]);

  const handleEnroll = async () => {
    if (!course) return;

    if (!isConnected) {
      toast.showWarning(
        "Wallet not connected",
        "Please connect your wallet to enroll"
      );
      return;
    }

    setIsEnrolling(true);
    try {
      const price = BigInt(course.price);

      // Pass the base price - enrollInCourse will calculate the platform fee internally
      const result = await enrollInCourse(course.courseId, true, price);

      if (result.success) {
        // Transaction confirmed on blockchain - toast already shown by enrollInCourse hook

        // TODO: Refresh course data after successful enrollment
        // const updatedCourse = await getCourseInfo(course.courseId)
        // if (updatedCourse) setCourse(updatedCourse)

        // Navigate to user's courses after a short delay
        setTimeout(() => navigate("/my-courses"), 1500);
      }
    } catch (error) {
      // Toast already shown by enrollInCourse hook
    } finally {
      setIsEnrolling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center bg-gray-50 min-h-screen">
        <div className="border-blue-600 border-b-2 rounded-full w-12 h-12 animate-spin"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex justify-center items-center bg-gray-50 min-h-screen">
        <div className="text-center">
          <h2 className="mb-2 font-bold text-gray-900 text-2xl">
            Course not found
          </h2>
          <button
            onClick={() => navigate("/")}
            className="text-blue-600 hover:text-blue-700"
          >
            Return to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const priceInMAS = fromNanoMAS(course.price);
  const platformFee = (parseFloat(priceInMAS) * 0.1).toFixed(2);
  const totalCost = (parseFloat(priceInMAS) * 1.1).toFixed(2);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-16 max-w-7xl">
          <div className="items-center gap-8 grid md:grid-cols-2">
            <div className="text-white">
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm">
                  {CATEGORY_LABELS[course.category]}
                </span>
                <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm">
                  {LEVEL_LABELS[course.level]}
                </span>
              </div>
              <h1 className="mb-4 font-bold text-4xl">{course.title}</h1>
              <p className="mb-6 text-blue-100 text-xl">{course.description}</p>

              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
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
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                  <span>{course.modules.length} modules</span>
                </div>
                {/* <div className="flex items-center gap-2">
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
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>{course.totalDuration} hours</span>
                </div> */}
                <div className="flex items-center gap-2">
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
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <span>{studentCount} students</span>
                </div>
              </div>
            </div>

            {/* Enrollment Card */}
            <div className="bg-white shadow-xl p-8 rounded-2xl">
              <div className="mb-6">
                <div className="mb-2 font-bold text-gray-900 text-4xl">
                  {priceInMAS}{" "}
                  <span className="text-gray-500 text-2xl">MAS</span>
                </div>
                <div className="text-gray-500 text-sm">
                  + {platformFee} MAS platform fee = {totalCost} MAS total
                </div>
              </div>

              {userEnrollmentId !== null ? (
                <>
                  {userEnrollment?.status === EnrollmentStatus.Completed ? (
                    <button
                      onClick={() => navigate("/certificates")}
                      className="bg-gradient-to-r from-purple-600 hover:from-purple-700 to-pink-600 hover:to-pink-700 py-4 rounded-xl w-full font-bold text-white text-lg transition-all"
                    >
                      ✓ Course Completed - View Certificate
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate(`/learn/${userEnrollmentId}`)}
                      className="bg-gradient-to-r from-green-600 hover:from-green-700 to-emerald-600 hover:to-emerald-700 py-4 rounded-xl w-full font-bold text-white text-lg transition-all"
                    >
                      Already Enrolled - Go to Course
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={isEnrolling || !isConnected || checkingEnrollment}
                  className="bg-gradient-to-r from-blue-600 hover:from-blue-700 to-purple-600 hover:to-purple-700 disabled:opacity-50 py-4 rounded-xl w-full font-bold text-white text-lg transition-all disabled:cursor-not-allowed"
                >
                  {checkingEnrollment
                    ? "Checking enrollment..."
                    : isEnrolling
                    ? "Enrolling..."
                    : isConnected
                    ? "Enroll Now"
                    : "Connect Wallet to Enroll"}
                </button>
              )}

              <div className="space-y-3 mt-6 text-gray-600 text-sm">
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-green-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Certificate upon completion</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-green-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Lifetime access to course materials</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-12 max-w-7xl">
        <h2 className="mb-6 font-bold text-gray-900 text-3xl">
          Course Modules
        </h2>

        <div className="space-y-4">
          {course.modules.map((module, index) => (
            <div
              key={module.moduleId}
              className="bg-white p-6 border border-gray-200 rounded-lg"
            >
              <div className="flex items-start gap-4">
                <div className="flex flex-shrink-0 justify-center items-center bg-blue-100 rounded-lg w-12 h-12">
                  <span className="font-bold text-blue-600">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <h3 className="mb-2 font-bold text-gray-900 text-xl">
                    {module.title}
                  </h3>
                  <p className="mb-4 text-gray-600">{module.description}</p>
                  {/* <div className="flex items-center gap-4 text-gray-500 text-sm">
                    <span>⏱️ {module.estimatedDuration} minutes</span>
                    <span>📝 Quiz: {module.requiredScore}% to pass</span>
                    {module.unlockDelay > 0 && (
                      <span>🔒 Unlocks after {module.unlockDelay} day(s)</span>
                    )}
                  </div> */}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
