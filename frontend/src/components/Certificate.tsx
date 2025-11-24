import React, { useEffect, useRef } from "react";
import type { Course, Enrollment } from "../types/contract";
import { format } from "date-fns";

interface CertificateProps {
  course: Course;
  enrollment: Enrollment;
  onImageGenerated?: (dataUrl: string) => void;
}

export const Certificate: React.FC<CertificateProps> = ({
  course,
  enrollment,
  onImageGenerated,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size (landscape format)
    canvas.width = 1200;
    canvas.height = 800;

    // Background gradient
    const gradient = ctx.createLinearGradient(
      0,
      0,
      canvas.width,
      canvas.height
    );
    gradient.addColorStop(0, "#3b82f6"); // blue-500
    gradient.addColorStop(1, "#9333ea"); // purple-600
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // White certificate area
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(50, 50, canvas.width - 100, canvas.height - 100);

    // Decorative border
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 8;
    ctx.strokeRect(70, 70, canvas.width - 140, canvas.height - 140);

    // Inner border
    ctx.strokeStyle = "#d1d5db"; // gray-300
    ctx.lineWidth = 2;
    ctx.strokeRect(90, 90, canvas.width - 180, canvas.height - 180);

    // Header - LearnChain logo text
    ctx.fillStyle = "#1f2937"; // gray-800
    ctx.font = "bold 48px serif";
    ctx.textAlign = "center";
    ctx.fillText("LearnChain", canvas.width / 2, 150);

    // Certificate title
    ctx.font = "italic 24px serif";
    ctx.fillStyle = "#6b7280"; // gray-500
    ctx.fillText("Certificate of Completion", canvas.width / 2, 200);

    // Divider line
    ctx.strokeStyle = "#e5e7eb"; // gray-200
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(300, 220);
    ctx.lineTo(900, 220);
    ctx.stroke();

    // This certifies that
    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#4b5563"; // gray-600
    ctx.fillText("This certifies that", canvas.width / 2, 270);

    // Student address (full)
    ctx.font = "bold 18px monospace";
    ctx.fillStyle = "#1f2937"; // gray-800
    ctx.fillText(enrollment.student, canvas.width / 2, 320);

    // Has successfully completed
    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#4b5563";
    ctx.fillText(
      "has successfully completed the course",
      canvas.width / 2,
      370
    );

    // Course title
    ctx.font = "bold 32px sans-serif";
    ctx.fillStyle = "#1f2937";

    // Handle long course titles
    const maxWidth = 800;
    const words = course.title.split(" ");
    let line = "";
    let y = 420;
    const lineHeight = 40;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, canvas.width / 2, y);
        line = words[n] + " ";
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, canvas.width / 2, y);

    // Course details
    y += 60;
    ctx.font = "18px sans-serif";
    ctx.fillStyle = "#6b7280";

    ctx.fillText(`${course.modules.length} modules`, canvas.width / 2, y);

    // Completion date
    y += 40;
    ctx.font = "18px sans-serif";
    ctx.fillStyle = "#4b5563";
    const completionDate = format(
      new Date(enrollment.completedAt),
      "MMMM d, yyyy"
    );
    ctx.fillText(`Completed on ${completionDate}`, canvas.width / 2, y);

    // Certificate ID
    y += 50;
    ctx.font = "italic 14px monospace";
    ctx.fillStyle = "#9ca3af"; // gray-400
    ctx.fillText(
      `Certificate ID: #${enrollment.enrollmentId}`,
      canvas.width / 2,
      y
    );

    // Footer decoration
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(400, canvas.height - 80);
    ctx.lineTo(800, canvas.height - 80);
    ctx.stroke();

    // Massa blockchain badge
    ctx.font = "bold 12px sans-serif";
    ctx.fillStyle = "#3b82f6";
    ctx.fillText(
      "Verified on Massa Blockchain",
      canvas.width / 2,
      canvas.height - 53
    );

    // Generate image data URL for download
    if (onImageGenerated) {
      const dataUrl = canvas.toDataURL("image/png");
      onImageGenerated(dataUrl);
    }
  }, [course, enrollment, onImageGenerated]);

  return (
    <div className="flex justify-center w-full">
      <canvas
        ref={canvasRef}
        className="shadow-lg border-2 border-gray-200 rounded-lg max-w-full h-auto"
        style={{ maxWidth: "100%", height: "auto" }}
      />
    </div>
  );
};
