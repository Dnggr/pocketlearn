// How things are named in progress.done. Kept apart from the content so the browser can use
// these without downloading it.
export const lessonId = (course: string, lesson: string) => `${course}/${lesson}`;
export const labId = (lab: string) => `lab/${lab}`;
export const interviewId = (course: string, id: string) => `interview/${course}/${id}`;
