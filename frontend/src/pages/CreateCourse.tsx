import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLearnChain } from "../hooks/useLearnChain";
import { useTransactionToast } from "../hooks/useTransactionToast";
import { CATEGORY_LABELS, LEVEL_LABELS } from "../config/contract";

interface FormModule {
  title: string;
  description: string;
  content: string; // Markdown content
  duration: number;
  unlockDelay: number;
  contentHash: string;
  requiredScore: number;
  resources: string[];
  quiz: {
    passingScore: number;
    maxAttempts: number;
    questions: FormQuestion[];
  };
}

interface FormQuestion {
  text: string;
  options: string[];
  correctOptionIndex: number;
  points: number;
  explanation: string;
}

export const CreateCourse = () => {
  const navigate = useNavigate();
  const { createCourse } = useLearnChain();
  const toast = useTransactionToast();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState("0");
  const [level, setLevel] = useState("0");
  const [price, setPrice] = useState("");
  const [certificateHash] = useState("");
  const [modules, setModules] = useState<FormModule[]>([
    {
      title: "",
      description: "",
      content: "",
      duration: 30,
      unlockDelay: 0,
      contentHash: "",
      requiredScore: 60,
      resources: [],
      quiz: {
        passingScore: 50,
        maxAttempts: 3,
        questions: [
          {
            text: "default",
            options: ["A", "B"],
            correctOptionIndex: 0,
            points: 100,
            explanation: "default",
          },
        ],
      },
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);

  const handleAddModule = () => {
    setModules([
      ...modules,
      {
        title: "",
        description: "",
        content: "",
        duration: 30,
        unlockDelay: 0,
        contentHash: "",
        requiredScore: 60,
        resources: [],
        quiz: {
          passingScore: 50,
          maxAttempts: 3,
          questions: [
            {
              text: "default",
              options: ["A", "B"],
              correctOptionIndex: 0,
              points: 100,
              explanation: "default",
            },
          ],
        },
      },
    ]);
  };

  const handleRemoveModule = (index: number) => {
    if (modules.length > 1) {
      setModules(modules.filter((_, i) => i !== index));
    }
  };

  const updateModuleField = (
    moduleIndex: number,
    field: keyof FormModule,
    value: any
  ) => {
    const newModules = [...modules];
    (newModules[moduleIndex] as any)[field] = value;
    setModules(newModules);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!title.trim()) {
      toast.showWarning("Validation error", "Please enter a course title");
      return;
    }
    if (!description.trim()) {
      toast.showWarning(
        "Validation error",
        "Please enter a course description"
      );
      return;
    }
    if (!price || isNaN(Number(price))) {
      toast.showWarning("Validation error", "Please enter a valid price");
      return;
    }
    if (modules.length === 0) {
      toast.showWarning("Validation error", "Please add at least one module");
      return;
    }

    for (let i = 0; i < modules.length; i++) {
      const module = modules[i];
      if (!module.title.trim()) {
        toast.showWarning(
          "Validation error",
          `Module ${i + 1}: Please enter a title`
        );
        return;
      }
      if (!module.content.trim()) {
        toast.showWarning(
          "Validation error",
          `Module ${i + 1}: Please enter module content`
        );
        return;
      }
    }

    setIsLoading(true);
    try {
      const result = await createCourse({
        title,
        description,
        imageHash: imageUrl || "",
        category: Number(category),
        level: Number(level),
        price,
        modules,
        certificateTemplateHash: certificateHash || "",
      });

      // Extract course ID from events
      if (result && result.events) {
        const courseCreatedEvent = result.events.find((event) =>
          event.data.startsWith("CourseCreated:")
        );

        if (courseCreatedEvent) {
          // Event format: "CourseCreated:{courseId}:{creator}"
          const parts = courseCreatedEvent.data.split(":");
          if (parts.length >= 2) {
            const courseId = parts[1];
            // Navigate to the newly created course page
            navigate(`/course/${courseId}`);
            return;
          }
        }
      }

      // Fallback: navigate to marketplace if we couldn't extract the course ID
      navigate("/");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 py-12 min-h-screen">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <h1 className="mb-8 font-bold text-gray-900 text-3xl">
          Create New Course
        </h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Course General Information */}
          <div className="bg-white shadow p-6 rounded-lg">
            <h2 className="mb-4 font-semibold text-xl">Course Information</h2>

            <div className="gap-4 grid grid-cols-1 md:grid-cols-2">
              <div>
                <label className="block mb-2 font-medium text-gray-700 text-sm">
                  Course Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                  placeholder="Enter course title"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium text-gray-700 text-sm">
                  Price (MAS) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                  placeholder="e.g., 10"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium text-gray-700 text-sm">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                >
                  {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-2 font-medium text-gray-700 text-sm">
                  Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                >
                  {Object.entries(LEVEL_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block mb-2 font-medium text-gray-700 text-sm">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                placeholder="Enter course description"
              />
            </div>

            <div className="gap-4 grid grid-cols-1 md:grid-cols-2 mt-4">
              <div>
                <label className="block mb-2 font-medium text-gray-700 text-sm">
                  Image URL
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>

          {/* Modules */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-gray-900 text-xl">Modules</h2>
              <button
                type="button"
                onClick={handleAddModule}
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-white transition-colors"
              >
                + Add Module
              </button>
            </div>

            {modules.map((module, moduleIndex) => (
              <div key={moduleIndex} className="bg-white shadow p-6 rounded-lg">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-medium text-gray-900 text-lg">
                    Module {moduleIndex + 1}
                  </h3>
                  {modules.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveModule(moduleIndex)}
                      className="hover:bg-red-50 px-3 py-1 rounded text-red-600 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="gap-4 grid grid-cols-1 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 font-medium text-gray-700 text-sm">
                      Module Title *
                    </label>
                    <input
                      type="text"
                      value={module.title}
                      onChange={(e) =>
                        updateModuleField(moduleIndex, "title", e.target.value)
                      }
                      className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                      placeholder="Enter module title"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700 text-sm">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={module.duration}
                      onChange={(e) =>
                        updateModuleField(
                          moduleIndex,
                          "duration",
                          Number(e.target.value)
                        )
                      }
                      className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700 text-sm">
                      Unlock Delay (days)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={module.unlockDelay}
                      onChange={(e) =>
                        updateModuleField(
                          moduleIndex,
                          "unlockDelay",
                          Number(e.target.value)
                        )
                      }
                      className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700 text-sm">
                      Required Score (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={module.requiredScore}
                      onChange={(e) =>
                        updateModuleField(
                          moduleIndex,
                          "requiredScore",
                          Number(e.target.value)
                        )
                      }
                      className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block mb-2 font-medium text-gray-700 text-sm">
                    Description
                  </label>
                  <textarea
                    value={module.description}
                    onChange={(e) =>
                      updateModuleField(
                        moduleIndex,
                        "description",
                        e.target.value
                      )
                    }
                    rows={2}
                    className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full"
                    placeholder="Enter module description"
                  />
                </div>

                {/* Module Content (Markdown) */}
                <div className="mt-4">
                  <label className="block mb-2 font-medium text-gray-700 text-sm">
                    Module Content (Markdown) *
                  </label>
                  <textarea
                    value={module.content}
                    onChange={(e) =>
                      updateModuleField(
                        moduleIndex,
                        "content",
                        e.target.value
                      )
                    }
                    rows={10}
                    className="px-3 py-2 border border-gray-300 focus:border-blue-500 rounded-md focus:outline-none focus:ring-blue-500 w-full font-mono text-sm"
                    placeholder="Enter module content in Markdown format...&#10;&#10;# Heading&#10;## Subheading&#10;&#10;- List item 1&#10;- List item 2&#10;&#10;```javascript&#10;// Code block&#10;console.log('Hello');&#10;```"
                  />
                  <p className="mt-1 text-gray-500 text-xs">
                    Supports Markdown formatting: headings, lists, code blocks, bold, italic, links, etc.
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-6 py-3 rounded-lg font-medium text-white transition-colors disabled:cursor-not-allowed"
            >
              {isLoading ? "Creating Course..." : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
