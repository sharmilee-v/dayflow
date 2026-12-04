export const TEMPO_EVENTS = {
  newTask: "tempo:new-task",
  command: "tempo:command",
  newList: "tempo:new-list",
  openTask: "tempo:open-task",
} as const;

function emit(name: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(name));
}

export const openNewTask = () => emit(TEMPO_EVENTS.newTask);
export const openCommand = () => emit(TEMPO_EVENTS.command);
export const openNewList = () => emit(TEMPO_EVENTS.newList);

export function openTask(id: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TEMPO_EVENTS.openTask, { detail: { id } }));
}
