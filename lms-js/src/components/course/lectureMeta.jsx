import { PlayCircle, FileText, ListChecks, Code2 } from "lucide-react";

const MAP = {
  video: { icon: PlayCircle, label: "Video" },
  notes: { icon: FileText, label: "Reading" },
  quiz: { icon: ListChecks, label: "Quiz" },
  coding: { icon: Code2, label: "Coding lab" },
};

export function lectureMeta(type) {
  return MAP[type] || MAP.video;
}

export function LectureTypeIcon({ type, className }) {
  const { icon: Icon } = lectureMeta(type);
  return <Icon className={className} />;
}
